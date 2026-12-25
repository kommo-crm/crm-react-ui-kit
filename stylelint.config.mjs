const VAR = String.raw`var\(\s*--[\w-]+\s*(?:,\s*var\(\s*--[\w-]+\s*\)\s*)?\)`;
const CALC = String.raw`calc\((?:${VAR}|[\d.\s+*/()-])+\)`;
const THEMED = `(?:${VAR}|${CALC}|inherit)`;
const RADIUS = String.raw`(?:${THEMED}|0|\d+%)`;

const COLOUR_MESSAGE = 'Take the colour from a theme variable: var(--…)';

const onlyValues = (pattern) => [new RegExp(`^${pattern}$`)];

/**
 * Severity of a rule that older code breaks: a warning until that code is fixed.
 * Stylelint exits with zero on warnings, so a warning does not fail `yarn lint`.
 */
const WARN_UNTIL_FIXED = 'warning';

const ANY_VALUE = [/./];

/**
 * Rules for the CSS modules. Themed values come from variables, structural
 * ones (`0`, `auto`, percentages) stay in the module.
 *
 * @type {import("stylelint").Config}
 */
export default {
  plugins: ['stylelint-no-unsupported-browser-features'],
  reportDescriptionlessDisables: true,
  reportInvalidScopeDisables: true,
  reportNeedlessDisables: true,
  rules: {
    'color-named': ['never', { message: COLOUR_MESSAGE }],
    'color-no-hex': [true, { message: COLOUR_MESSAGE }],
    /**
     * Older browsers do not support `color-mix()`. An app that does not need
     * them can use it in the value of a theme variable.
     */
    'function-disallowed-list': [
      [
        'rgb',
        'rgba',
        'hsl',
        'hsla',
        'hwb',
        'lab',
        'lch',
        'oklab',
        'oklch',
        'color',
        'color-mix',
      ],
      { message: COLOUR_MESSAGE },
    ],
    /**
     * The browser versions are in `.browserslistrc`.
     */
    'plugin/no-unsupported-browser-features': [
      true,
      {
        ignore: [
          /**
           * The CSS build compiles nesting and adds the prefixed properties.
           */
          'css-nesting',
          'css-logical-props',
          'css-appearance',
          'intrinsic-width',
          /**
           * Only `overflow: clip` and the two-value syntax lack support.
           */
          'css-overflow',
          /**
           * Matches `minmax()`, which works wherever grid does.
           */
          'css-math-functions',
          /**
           * Allowed exceptions. Older browsers show no spacing from `gap` in
           * a flex container and no outline from `:focus-visible`.
           */
          'flexbox-gap',
          'css-focus-visible',
        ],
        severity: WARN_UNTIL_FIXED,
      },
    ],
    /**
     * Features that the plugin above does not know or that its `ignore` hides.
     * The build does not add fallbacks for them.
     */
    'declaration-property-value-disallowed-list': [
      {
        '/^(?:margin|padding)-(?:inline|block)$/': ANY_VALUE,
        '/^inset(?:-|$)/': ANY_VALUE,
        'aspect-ratio': ANY_VALUE,
        'overflow-wrap': ['anywhere'],
        '/^overflow/': [/\bclip\b/],
        '/.*/': [/\b(?:min|max|clamp)\(/],
      },
      {
        message: (property, value) =>
          `The oldest browsers in .browserslistrc do not support "${property}: ${value}"`,
        severity: WARN_UNTIL_FIXED,
      },
    ],
    'declaration-no-important': [
      true,
      {
        message: 'A consumer overrides styles with a single class',
        severity: WARN_UNTIL_FIXED,
      },
    ],
    'declaration-property-value-allowed-list': [
      {
        /**
         * `1` and `2` order the layers inside a component.
         */
        'z-index': onlyValues(`(?:${THEMED}|auto|[0-2])`),
        'font': onlyValues(`(?:${VAR}|inherit)`),
        'font-size': onlyValues(`(?:${THEMED}|0|100%)`),
        'font-weight': onlyValues(THEMED),
        '/^border(-\\w+)*-radius$/': onlyValues(
          String.raw`${RADIUS}(?:[\s/]+${RADIUS})*`
        ),
      },
      {
        message: (property, value) =>
          `Take "${property}" from a theme variable instead of "${value}"`,
        severity: WARN_UNTIL_FIXED,
      },
    ],
  },
};
