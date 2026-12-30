import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { register } from 'ts-node';

/**
 * Compiles the rules when ESLint loads them. It does not check the types:
 * `yarn lint` does that with `tsc`.
 */
register({
  transpileOnly: true,
  scope: true,
  scopeDir: fileURLToPath(new URL('.', import.meta.url)),
  project: fileURLToPath(new URL('../../tsconfig.json', import.meta.url)),
});

/**
 * `ts-node` compiles only what `require` loads: a static `import` runs before
 * `register`.
 */
const require = createRequire(import.meta.url);

const { arrowFunctions } = require('./rules/arrow-functions');
const { jsdocBlock } = require('./rules/jsdoc-block');
const { noBuiltInText } = require('./rules/no-built-in-text');

/**
 * Rules of this repository. One rule is one file, or a folder when it has parts.
 */
export default {
  rules: {
    'arrow-functions': arrowFunctions,
    'jsdoc-block': jsdocBlock,
    'no-built-in-text': noBuiltInText,
  },
};
