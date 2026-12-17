import { execFileSync } from 'node:child_process';

export const BASE_BRANCH = 'origin/main';

export const git = (...args) =>
  execFileSync('git', args, { encoding: 'utf8' }).trim();

const listFiles = (...args) =>
  git(...args)
    .split('\0')
    .filter(Boolean);

/** Returns the commit the branch started from. */
export const getBaseCommit = () => git('merge-base', 'HEAD', BASE_BRANCH);

/**
 * Returns the files changed since the branch started, uncommitted and
 * untracked ones included; paths are relative to the repository root.
 */
export const getChangedFiles = () => [
  ...listFiles(
    'diff',
    '-z',
    '--name-only',
    '--diff-filter=ACMR',
    getBaseCommit()
  ),
  ...listFiles('ls-files', '-z', '--others', '--exclude-standard'),
];
