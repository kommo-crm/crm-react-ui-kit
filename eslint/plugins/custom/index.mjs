import { arrowFunctions } from './rules/arrow-functions.mjs';
import { jsdocBlock } from './rules/jsdoc-block/index.mjs';
import { noBuiltInText } from './rules/no-built-in-text.mjs';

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
