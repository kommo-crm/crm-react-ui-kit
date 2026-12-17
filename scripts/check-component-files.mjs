import { existsSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

import ts from 'typescript';

import { getBaseCommit, git } from './changed-files.mjs';
import {
  COMPONENTS_DIR,
  getComponentNames,
  INTERNAL_COMPONENTS,
  PACKAGE_DIR,
} from './components.mjs';

/** Components that render no node of their own: nothing to see or to pass. */
const WITHOUT_NODE = ['ConfigProvider', 'Portal'];

/** Compound components whose root only holds the state, as in Radix overlays. */
const ROOTS_WITHOUT_NODE = ['ContextMenu'];

const getNewComponents = () => {
  const path = relative(process.cwd(), COMPONENTS_DIR);
  const existing = git('ls-tree', '--name-only', getBaseCommit(), `${path}/`)
    .split('\n')
    .map((entry) => entry.slice(path.length + 1));

  return getComponentNames().filter((name) => !existing.includes(name));
};

/** Returns the `.tsx` files of the component, relative to its folder. */
const getFiles = (name) =>
  existsSync(join(COMPONENTS_DIR, name))
    ? readdirSync(join(COMPONENTS_DIR, name), { recursive: true }).filter(
        (file) => file.endsWith('.tsx')
      )
    : [];

const isUnitTest = (file) => /(?<!\.e2e)\.test\.tsx$/.test(file);

const findNodes = (root, isMatch) => {
  const nodes = [];
  const visit = (node) => {
    if (isMatch(node)) {
      nodes.push(node);
    }

    node.forEachChild(visit);
  };

  visit(root);

  return nodes;
};

const isForwardRefCall = (node) =>
  ts.isCallExpression(node) &&
  /^(React\.)?forwardRef$/.test(node.expression.getText());

/** Finds components and contract calls; a name may be an imported constant. */
const createReader = (files) => {
  const { options } = ts.getParsedCommandLineOfConfigFile(
    join(PACKAGE_DIR, 'tsconfig.check.json'),
    {},
    { ...ts.sys, onUnRecoverableConfigFileDiagnostic: console.error }
  );
  const program = ts.createProgram(files, options);
  const checker = program.getTypeChecker();

  const getString = (node) => {
    const type = node && checker.getTypeAtLocation(node);

    return type?.isStringLiteral() ? type.value : undefined;
  };

  return {
    /** Returns the parts with `forwardRef`: the others render no own node. */
    getParts: (file) => {
      const source = program.getSourceFile(file);
      const assignments = findNodes(source, ts.isBinaryExpression);

      return findNodes(source, ts.isVariableDeclaration)
        .filter((node) => findNodes(node, isForwardRefCall).length > 0)
        .map((node) => {
          const variable = node.name.getText();
          const assignment = assignments.find(
            ({ left }) => left.getText() === `${variable}.displayName`
          );

          return { file, variable, displayName: getString(assignment?.right) };
        });
    },
    /** Returns `displayName` of every `itFollowsComponentContract` call. */
    getCheckedNames: (file) =>
      findNodes(program.getSourceFile(file), ts.isCallExpression)
        .filter(
          (node) => node.expression.getText() === 'itFollowsComponentContract'
        )
        .flatMap((node) => findNodes(node, ts.isPropertyAssignment))
        .filter((node) => node.name.getText() === 'displayName')
        .map((node) => getString(node.initializer)),
  };
};

const getContractProblems = (name, reader) => {
  const directory = join(COMPONENTS_DIR, name);
  const files = getFiles(name);
  const parts = files
    .filter((file) => !file.includes('__'))
    .flatMap((file) => reader.getParts(join(directory, file)));
  const checkedNames = files
    .filter(isUnitTest)
    .flatMap((file) => reader.getCheckedNames(join(directory, file)));
  const names = parts.map((part) => part.displayName);
  const hasRoot = names.includes(name) || names.includes(`${name}.Root`);

  return [
    ...(hasRoot || ROOTS_WITHOUT_NODE.includes(name)
      ? []
      : [
          'forward ref to the node of the root, or add it to ROOTS_WITHOUT_NODE in scripts/check-component-files.mjs if it has none',
        ]),
    ...parts.flatMap(({ file, variable, displayName }) => {
      const place = `${variable} in ${relative(directory, file)}`;

      if (!displayName) {
        return `set displayName of ${place}`;
      }

      if (names.indexOf(displayName) !== names.lastIndexOf(displayName)) {
        return `displayName '${displayName}' of ${place} is not unique`;
      }

      return checkedNames.includes(displayName)
        ? []
        : `call itFollowsComponentContract with displayName '${displayName}' for ${place}`;
    }),
  ];
};

const getProblems = (name, reader) => {
  /** An internal component is seen through the public one that renders it. */
  const isVisualChecked = ![...WITHOUT_NODE, ...INTERNAL_COMPONENTS].includes(
    name
  );
  const missingFiles = [
    'index.ts',
    `__tests__/${name}.test.tsx`,
    ...(isVisualChecked
      ? [`__tests__/${name}.e2e.test.tsx`, `__stories__/${name}.stories.tsx`]
      : []),
  ].filter((file) => !existsSync(join(COMPONENTS_DIR, name, file)));

  return [
    ...missingFiles.map((file) => `add ${file}`),
    ...(WITHOUT_NODE.includes(name) ? [] : getContractProblems(name, reader)),
  ].map((problem) => `${name}: ${problem}`);
};

const requestedNames = process.argv.slice(2);
const names = [...new Set([...getNewComponents(), ...requestedNames])];
const reader = createReader(
  names.flatMap((name) =>
    getFiles(name).map((file) => join(COMPONENTS_DIR, name, file))
  )
);
const problems = names.flatMap((name) => getProblems(name, reader));

console.log(`Components checked: ${names.join(', ') || 'no new ones'}`);

if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exitCode = 1;
}
