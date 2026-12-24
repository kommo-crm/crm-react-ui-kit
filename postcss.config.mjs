import postcssImport from 'postcss-import';
import postcssNested from 'postcss-nested';
import postcssPresetEnv from 'postcss-preset-env';
import postcssSelectorReplace from 'postcss-selector-replace';

export default {
  plugins: [
    postcssImport,
    postcssNested,
    /**
     * Reads the browser versions from `.browserslistrc`.
     */
    postcssPresetEnv({
      features: {
        /**
         * The plugin writes `margin-right` for `margin-inline-end`, which is
         * the wrong side in RTL. The older browsers get a prefixed property.
         */
        'logical-properties-and-values': false,
      },
    }),
    postcssSelectorReplace({ before: [/{{emptyValue}}/g], after: [''] }),
  ],
};
