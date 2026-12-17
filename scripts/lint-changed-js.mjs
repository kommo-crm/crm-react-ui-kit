import { ESLint } from 'eslint';

import { getChangedFiles } from './changed-files.mjs';

const ERROR = 2;

/** Reports every disable comment that does not say why it is there. */
const getUnexplainedDisables = ({ suppressedMessages }) =>
  suppressedMessages
    .filter(({ suppressions }) =>
      suppressions.some(({ justification }) => !justification)
    )
    .map(({ ruleId, line, column }) => ({
      ruleId,
      line,
      column,
      severity: ERROR,
      message: `Say why the rule is disabled: "eslint-disable… ${ruleId} -- reason"`,
    }));

const files = getChangedFiles().filter((file) => /\.[cm]?[jt]sx?$/.test(file));

const eslint = new ESLint({
  overrideConfigFile: 'eslint.strict.config.mjs',
  warnIgnored: false,
});

const results = (files.length > 0 ? await eslint.lintFiles(files) : []).map(
  (result) => {
    const unexplained = getUnexplainedDisables(result);

    return {
      ...result,
      messages: [...result.messages, ...unexplained],
      errorCount: result.errorCount + unexplained.length,
    };
  }
);

const formatter = await eslint.loadFormatter('stylish');

console.log(await formatter.format(results));
console.log(`${files.length} changed files checked`);

if (results.some((result) => result.errorCount + result.warningCount > 0)) {
  process.exitCode = 1;
}
