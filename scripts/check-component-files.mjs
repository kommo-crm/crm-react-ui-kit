import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

import { getBaseCommit, git } from './changed-files.mjs';
import {
  COMPONENTS_DIR,
  getComponentNames,
  INTERNAL_COMPONENTS,
} from './components.mjs';

/** Components that render no node of their own: nothing to see or to pass. */
const WITHOUT_NODE = ['ConfigProvider', 'Portal'];

const DECLARED_NAME = /(?:displayName|DISPLAY_NAME) = '([^']+)'/g;

/** The line starts with the code, so a commented out call does not count. */
const CONTRACT_CALL = /^\s*itFollowsComponentContract\(/m;
const CHECKED_NAME = /^\s*displayName: '([^']+)'/gm;

const getNewComponents = () => {
  const path = relative(process.cwd(), COMPONENTS_DIR);
  const existing = git('ls-tree', '--name-only', getBaseCommit(), `${path}/`)
    .split('\n')
    .map((entry) => entry.slice(path.length + 1));

  return getComponentNames().filter((name) => !existing.includes(name));
};

const getMatches = (text, pattern) =>
  [...text.matchAll(pattern)].map(([, match]) => match);

/**
 * Returns the component and its parts that render a node, by `displayName`;
 * a part without `forwardRef`, such as a provider, has nothing to check.
 */
const getPartNames = (name) => {
  const directory = join(COMPONENTS_DIR, name);
  const parts = readdirSync(directory, { recursive: true })
    .filter((file) => file.endsWith('.tsx') && !file.includes('__'))
    .map((file) => readFileSync(join(directory, file), 'utf8'))
    .filter((source) => source.includes('forwardRef'))
    .flatMap((source) => getMatches(source, DECLARED_NAME))
    .filter((part) => part === name || part.startsWith(`${name}.`));

  return [...new Set(parts)];
};

const getProblems = (name) => {
  const testFile = `__tests__/${name}.test.tsx`;
  const visualFiles = [
    `__tests__/${name}.e2e.test.tsx`,
    `__stories__/${name}.stories.tsx`,
  ];

  /** An internal component is seen through the public one that renders it. */
  const isVisualChecked = ![...WITHOUT_NODE, ...INTERNAL_COMPONENTS].includes(
    name
  );
  const missingFiles = [
    'index.ts',
    testFile,
    ...(isVisualChecked ? visualFiles : []),
  ].filter((file) => !existsSync(join(COMPONENTS_DIR, name, file)));

  if (missingFiles.length > 0) {
    return missingFiles.map((file) => `${name}: add ${file}`);
  }

  if (WITHOUT_NODE.includes(name)) {
    return [];
  }

  const test = readFileSync(join(COMPONENTS_DIR, name, testFile), 'utf8');
  const checkedNames = CONTRACT_CALL.test(test)
    ? getMatches(test, CHECKED_NAME)
    : [];

  return [...new Set([name, ...getPartNames(name)])]
    .filter((part) => !checkedNames.includes(part))
    .map(
      (part) =>
        `${name}: call itFollowsComponentContract with displayName: '${part}' in ${testFile}`
    );
};

const requestedNames = process.argv.slice(2);
const names = [...new Set([...getNewComponents(), ...requestedNames])];
const problems = names.flatMap(getProblems);

console.log(`Components checked: ${names.join(', ') || 'no new ones'}`);

if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exitCode = 1;
}
