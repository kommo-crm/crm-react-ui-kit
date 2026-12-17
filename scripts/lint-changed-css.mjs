import stylelint from 'stylelint';

import { getChangedFiles } from './changed-files.mjs';

const files = getChangedFiles().filter((file) => file.endsWith('.module.css'));

if (files.length > 0) {
  const { report, errored } = await stylelint.lint({
    files,
    formatter: 'compact',
  });

  console.log(report);

  if (errored) {
    process.exitCode = 1;
  }
}

console.log(`${files.length} changed CSS modules checked`);
