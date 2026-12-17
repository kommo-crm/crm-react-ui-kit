import { existsSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

import { getBaseCommit, git } from './changed-files.mjs';
import {
  COMPONENTS_DIR,
  getComponentNames,
  INTERNAL_COMPONENTS,
} from './components.mjs';

const CONTRACT_HELPER = 'itFollowsComponentContract(';

/** Components that render no node of their own: nothing to see or to pass. */
const WITHOUT_NODE = ['ConfigProvider', 'Portal'];

/**
 * Components that put `className` on the wrapper and the rest props on an inner
 * node, so the contract test fails on them by design.
 */
const WITH_SPLIT_PROPS = [
  'Checkbox',
  'Input',
  'ScrollArea',
  'Switcher',
  'TextArea',
];

const getNewComponents = () => {
  const path = relative(process.cwd(), COMPONENTS_DIR);
  const existing = git('ls-tree', '--name-only', getBaseCommit(), `${path}/`)
    .split('\n')
    .map((entry) => entry.slice(path.length + 1));

  return getComponentNames().filter((name) => !existing.includes(name));
};

const getProblems = (name) => {
  const testFile = `__tests__/${name}.test.tsx`;
  const visualFiles = [
    `__tests__/${name}.e2e.test.tsx`,
    `__stories__/${name}.stories.tsx`,
  ];
  const missingFiles = [
    'index.ts',
    testFile,
    ...(WITHOUT_NODE.includes(name) ? [] : visualFiles),
  ].filter((file) => !existsSync(join(COMPONENTS_DIR, name, file)));

  if (missingFiles.length > 0) {
    return missingFiles.map((file) => `${name}: add ${file}`);
  }

  const test = readFileSync(join(COMPONENTS_DIR, name, testFile), 'utf8');
  const hasContract =
    test.includes(CONTRACT_HELPER) ||
    [...WITHOUT_NODE, ...WITH_SPLIT_PROPS].includes(name);

  return hasContract
    ? []
    : [`${name}: call ${CONTRACT_HELPER}…) in ${testFile}`];
};

const requestedNames = process.argv.slice(2);
const names = [...new Set([...getNewComponents(), ...requestedNames])].filter(
  (name) => !INTERNAL_COMPONENTS.includes(name)
);
const problems = names.flatMap(getProblems);

console.log(`Components checked: ${names.join(', ') || 'no new ones'}`);

if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exitCode = 1;
}
