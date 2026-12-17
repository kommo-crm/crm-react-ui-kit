import jsxA11y from 'eslint-plugin-jsx-a11y';

import baseConfig from './eslint.config.mjs';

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
      'no-restricted-properties': [
        'error',
        ...['describe', 'it', 'test'].map((object) => ({
          object,
          property: 'only',
          message: 'A focused test hides the rest of the file.',
        })),
      ],
    },
  },
  {
    /** Storybook runs `render` as a component, Playwright fixtures call `use`. */
    files: ['**/*.stories.tsx', '**/tests/e2e/**'],
    rules: { 'react-hooks/rules-of-hooks': 'off' },
  },
];
