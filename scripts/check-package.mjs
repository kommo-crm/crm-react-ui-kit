import { spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';

import {
  COMPONENTS_DIR,
  getComponentNames,
  INTERNAL_COMPONENTS,
  PACKAGE_DIR,
} from './components.mjs';

/** Public components whose stylesheet has no `./assets` export. */
const STYLESHEETS_WITHOUT_EXPORT = ['Label'];

/** Stylesheets that belong to the library, not to a component. */
const SHARED_STYLESHEETS = ['theme', 'icons'];

/**
 * CSS modules that share a name, with the number of files. The build emits
 * them as `Name.css`, `Name2.css`, so `./assets/Name.css` may hold the styles
 * of another component. New duplicates are not allowed.
 */
const DUPLICATE_STYLESHEETS = {
  Arrow: 2,
  Content: 2,
  Item: 4,
  ItemRoot: 3,
  Label: 2,
  List: 2,
  Trigger: 2,
};

const manifest = JSON.parse(
  readFileSync(join(PACKAGE_DIR, 'package.json'), 'utf8')
);

/** Runs the command; its own output explains a failure, not a stack trace. */
const run = (command, args, cwd) => {
  const { status } = spawnSync(command, args, { cwd, stdio: 'inherit' });

  if (status !== 0) {
    throw new Error(`Command failed: ${basename(command)} ${args.join(' ')}`);
  }
};

const getExportedNames = () => {
  const paths = Object.keys(manifest.exports).filter((path) => path !== '.');
  const isAsset = (path) => path.startsWith('./assets/');

  return {
    components: paths
      .filter((path) => !isAsset(path))
      .map((path) => path.slice(2)),
    stylesheets: paths.filter(isAsset).map((path) => basename(path, '.css')),
  };
};

const getDifference = (from, to) => from.filter((name) => !to.includes(name));

const checkNames = (title, actual, expected, hint = '') => [
  ...getDifference(expected, actual).map(
    (name) => `${title}: add ${name}${hint}`
  ),
  ...getDifference(actual, expected).map(
    (name) => `${title}: ${name} does not belong here`
  ),
];

const checkOrder = (title, actual, reference) => {
  const expected = reference.filter((name) => actual.includes(name));
  const index = actual.findIndex((name, i) => name !== expected[i]);

  return index === -1
    ? []
    : [
        `${title}: expected ${expected[index]} before ${actual[index]}, as in exports`,
      ];
};

const checkStylesheetNames = () => {
  const counts = {};
  const files = readdirSync(join(PACKAGE_DIR, 'src'), { recursive: true });

  for (const file of files.filter((path) => path.endsWith('.module.css'))) {
    const name = basename(file, '.module.css');

    counts[name] = (counts[name] ?? 0) + 1;
  }

  return Object.entries({ ...DUPLICATE_STYLESHEETS, ...counts })
    .filter(
      ([name]) => (counts[name] ?? 0) !== (DUPLICATE_STYLESHEETS[name] ?? 1)
    )
    .map(
      ([name]) =>
        `${name}.module.css: ${counts[name] ?? 0} files share the name, expected ` +
        `${DUPLICATE_STYLESHEETS[name] ?? 1}; rename the new one or update DUPLICATE_STYLESHEETS`
    );
};

const checkStylesheetTargets = () =>
  Object.entries(manifest.exports)
    .filter(
      ([path, target]) =>
        path.startsWith('./assets/') && target !== path.replace('.', './dist')
    )
    .map(([path, target]) => `${path}: points to another file, ${target}`);

/** Compares `exports` and `typesVersions` with the component folders. */
const checkManifest = () => {
  const folders = getComponentNames();
  const publicFolders = getDifference(folders, INTERNAL_COMPONENTS);
  const styledFolders = publicFolders.filter((name) =>
    existsSync(join(COMPONENTS_DIR, name, `${name}.module.css`))
  );
  const exported = getExportedNames();
  const typed = Object.keys(manifest.typesVersions['*']);

  return [
    ...getDifference(INTERNAL_COMPONENTS, folders).map(
      (name) => `INTERNAL_COMPONENTS: ${name} has no folder`
    ),
    ...checkNames(
      'exports',
      exported.components,
      publicFolders,
      ', or list it in INTERNAL_COMPONENTS in scripts/components.mjs'
    ),
    ...checkNames('typesVersions', typed, publicFolders),
    ...checkNames('./assets exports', exported.stylesheets, [
      ...getDifference(styledFolders, STYLESHEETS_WITHOUT_EXPORT),
      ...SHARED_STYLESHEETS,
    ]),
    ...checkOrder('typesVersions', typed, exported.components),
    ...checkOrder('./assets exports', exported.stylesheets, [
      ...exported.components,
      ...SHARED_STYLESHEETS,
    ]),
    ...checkStylesheetTargets(),
    ...checkStylesheetNames(),
  ];
};

/** Returns the files named in `exports` and `typesVersions` but not built. */
const checkBuiltFiles = () => {
  const files = [
    ...Object.values(manifest.exports).flatMap((target) =>
      typeof target === 'string' ? target : Object.values(target)
    ),
    ...Object.values(manifest.typesVersions['*']).flat(),
  ];

  return files
    .filter((file) => !existsSync(join(PACKAGE_DIR, file)))
    .map((file) => `${file} does not exist after the build`);
};

/** Fails to compile when an import is missing or silently typed as `any`. */
const getConsumerSource = () => {
  const imports = getExportedNames().components.map(
    (name) =>
      `import { ${name} } from '${manifest.name}/${name}';\n` +
      `export const is${name}Any: IsAny<typeof ${name}> = false;`
  );

  return [
    'type IsAny<T> = 0 extends 1 & T ? true : false;',
    `import { Appearance } from '${manifest.name}';`,
    'export const isAppearanceAny: IsAny<typeof Appearance> = false;',
    ...imports,
  ].join('\n');
};

/** Installs the packed library into an empty project and compiles imports. */
const checkInstalledPackage = () => {
  const projectDir = mkdtempSync(join(tmpdir(), 'ui-kit-consumer-'));

  try {
    run(
      'npm',
      ['pack', '--loglevel', 'error', '--pack-destination', projectDir],
      PACKAGE_DIR
    );

    const [tarball] = readdirSync(projectDir);

    writeFileSync(join(projectDir, 'package.json'), '{ "private": true }');
    writeFileSync(join(projectDir, 'index.ts'), getConsumerSource());
    run(
      'npm',
      [
        'install',
        '--loglevel',
        'error',
        '--ignore-scripts',
        '--no-audit',
        '--no-fund',
        '--prefer-offline',
        `./${tarball}`,
        'react@18',
        'react-dom@18',
        '@types/react@18',
        '@types/react-dom@18',
      ],
      projectDir
    );

    for (const moduleResolution of ['node', 'bundler']) {
      console.log(`tsc --moduleResolution ${moduleResolution}`);
      run(
        resolve('node_modules/.bin/tsc'),
        [
          '--noEmit',
          '--strict',
          '--esModuleInterop',
          '--target',
          'esnext',
          '--module',
          'esnext',
          '--moduleResolution',
          moduleResolution,
          'index.ts',
        ],
        projectDir
      );
    }
  } finally {
    rmSync(projectDir, { recursive: true });
  }
};

const getProblems = () => {
  if (!process.argv.includes('--built')) {
    return checkManifest();
  }

  run('yarn', ['--silent', 'build'], PACKAGE_DIR);

  const missingFiles = checkBuiltFiles();

  if (missingFiles.length === 0) {
    checkInstalledPackage();
  }

  return missingFiles;
};

try {
  const problems = getProblems();

  if (problems.length > 0) {
    throw new Error(problems.join('\n'));
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
