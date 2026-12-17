import jsxA11y from 'eslint-plugin-jsx-a11y';

import baseConfig from './eslint.config.mjs';

const forbidTestProperty = (property, message) =>
  ['describe', 'it', 'test'].map((object) => ({ object, property, message }));

const FOCUSED_TESTS = forbidTestProperty(
  'only',
  'A focused test hides the rest of the file.'
);

/** Jest aliases of `only` and `skip`. */
const TEST_ALIASES = ['fit', 'fdescribe', 'xit', 'xtest', 'xdescribe'].map(
  (name) => ({ name, message: 'Write a plain test: it must always run.' })
);

/**
 * Rules for the files changed in a branch. They are not part of the base
 * config: the code written before them does not follow them yet.
 *
 * @type {import("eslint").Linter.Config[]}
 */
export default [
  ...baseConfig,
  {
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    settings: { react: { version: 'detect' } },
  },
  {
    ...jsxA11y.flatConfigs.recommended,
    files: ['**/*.{jsx,tsx}'],
  },
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
      'import/no-cycle': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      'no-restricted-properties': ['error', ...FOCUSED_TESTS],
      'no-restricted-globals': ['error', ...TEST_ALIASES],
    },
  },
  {
    /** E2e tests skip the platforms where the picture is the same. */
    files: ['**/*.test.{ts,tsx}'],
    ignores: ['**/*.e2e.test.tsx'],
    rules: {
      'no-restricted-properties': [
        'error',
        ...FOCUSED_TESTS,
        ...forbidTestProperty('skip', 'A skipped test checks nothing.'),
      ],
    },
  },
  {
    /** Storybook runs `render` as a component, Playwright fixtures call `use`. */
    files: ['**/*.stories.tsx', '**/tests/e2e/**'],
    rules: { 'react-hooks/rules-of-hooks': 'off' },
  },
];
