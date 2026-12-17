import { spawn } from 'node:child_process';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

import { git } from './changed-files.mjs';
import { getComponentNames } from './components.mjs';

const USAGE = `Usage: yarn check:component [Name] [--fast]

  Name    folder in src/components: also check that it has tests, stories and
          a contract test; new components are checked without naming them
  --fast  skip the build and the packed package; such a run is not recorded`;

/** The steps do not depend on each other and run at the same time. */
const getFastSteps = (name = '') => [
  {
    title: 'ESLint and build types, all files',
    command: 'yarn workspaces run lint',
  },
  {
    title: 'Strict ESLint, changed files',
    command: 'node scripts/lint-changed-js.mjs',
  },
  {
    title: 'Stylelint, changed files',
    command: 'node scripts/lint-changed-css.mjs',
  },
  {
    title: 'Types of tests, stories and playgrounds',
    command:
      'yarn -s tsc -p packages/ui-kit/tsconfig.check.json && yarn -s tsc --noEmit -p packages/storybook/tsconfig.json',
  },
  {
    title: 'Unit tests',
    command: 'yarn workspace @kommo-crm/crm-react-ui-kit test',
  },
  { title: 'Package exports', command: 'node scripts/check-package.mjs' },
  {
    title: 'Component files',
    command: `node scripts/check-component-files.mjs ${name}`,
  },
];

const PACKED_STEP = {
  title: 'Build and packed package',
  command: 'node scripts/check-package.mjs --built',
};

/** Holds the last commit that passed every check; private to the worktree. */
const STAMP_FILE = git('rev-parse', '--git-path', 'component-check');

const getHead = () => git('rev-parse', 'HEAD');
const isTreeClean = () =>
  git('status', '--porcelain', '--untracked-files=normal') === '';

const isHeadChecked = () =>
  existsSync(STAMP_FILE) && readFileSync(STAMP_FILE, 'utf8') === getHead();

/** Runs the step; its output is printed only when the step fails. */
const runStep = ({ title, command }) =>
  new Promise((done) => {
    const startedAt = Date.now();
    const child = spawn(command, {
      shell: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const output = [];

    child.stdout.on('data', (chunk) => output.push(chunk));
    child.stderr.on('data', (chunk) => output.push(chunk));
    child.on('close', (code) => {
      const isPassed = code === 0;
      const seconds = ((Date.now() - startedAt) / 1000).toFixed(1);

      if (!isPassed) {
        console.log(`\n--- ${title}\n${Buffer.concat(output)}`);
      }

      done({ title, isPassed, status: isPassed ? 'ok' : 'FAIL', seconds });
    });
  });

const verify = () => {
  if (isHeadChecked()) {
    return true;
  }

  console.error(
    `${getHead().slice(0, 8)} has not passed "yarn check:component" on a clean tree`
  );

  return false;
};

const check = async (name, isFast) => {
  const head = getHead();
  const wasTreeClean = isTreeClean();
  const results = await Promise.all(getFastSteps(name).map(runStep));

  /** The build replaces dist, which the other steps may be reading. */
  results.push(
    isFast
      ? {
          title: PACKED_STEP.title,
          isPassed: true,
          status: 'skip',
          seconds: '-',
        }
      : await runStep(PACKED_STEP)
  );

  console.log();

  for (const { title, status, seconds } of results) {
    console.log(`${status.padEnd(5)}${seconds.padStart(6)}  ${title}`);
  }

  console.log('\nScreenshot tests are not included: yarn test:e2e');

  const isPassed = results.every((result) => result.isPassed);
  const isCommitUnchanged = wasTreeClean && isTreeClean() && getHead() === head;

  if (!isPassed) {
    if (isCommitUnchanged && isHeadChecked()) {
      rmSync(STAMP_FILE);
    }

    console.log('Failed');
  } else if (isFast) {
    console.log(
      'Passed, but incomplete: run without --fast to record the commit'
    );
  } else if (isCommitUnchanged) {
    writeFileSync(STAMP_FILE, head);
    console.log(`Passed, recorded for ${head.slice(0, 8)}`);
  } else {
    console.log('Passed, not recorded: commit the changes and run again');
  }

  return isPassed;
};

const args = process.argv.slice(2);
const flags = args.filter((arg) => arg.startsWith('-'));
const names = args.filter((arg) => !arg.startsWith('-'));
const isVerify = args.length === 1 && flags[0] === '--verify';
const isCheck =
  names.length <= 1 &&
  names.every((name) => getComponentNames().includes(name)) &&
  flags.every((flag) => flag === '--fast');

if (!isVerify && !isCheck) {
  console.error(USAGE);
  process.exit(1);
}

const isSuccessful = isVerify
  ? verify()
  : await check(names[0], flags.includes('--fast'));

process.exitCode = isSuccessful ? 0 : 1;
