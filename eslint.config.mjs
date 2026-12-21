import path from 'node:path';

import eslint from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import eslintReact from 'eslint-plugin-react';
import prettierPlugin from 'eslint-plugin-prettier';
import eslintConfigPrettier from 'eslint-config-prettier';
import onlyVar from 'eslint-plugin-only-var';
import stylistic from '@stylistic/eslint-plugin';
import jsdoc from 'eslint-plugin-jsdoc';
import importPlugin from 'eslint-plugin-import';
import * as mdx from 'eslint-plugin-mdx';
import hooksPlugin from 'eslint-plugin-react-hooks';
import postCssModules from 'eslint-plugin-postcss-modules';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import jest from 'eslint-plugin-jest';

/**
 * Severity of a rule that older code breaks: a warning until that code is fixed.
 * `yarn lint` runs ESLint with `--quiet`, so a warning does not fail it.
 */
const WARN_UNTIL_FIXED = 'warn';

/**
 * Tool directives and build annotations depend on their original comment syntax.
 */
const commentDirectives = [
  /^(?:eslint(?:$|\s|-disable\b|-enable\b|-env\b)|(?:globals?|exported)\s)/,
  /^@ts-(?:check|nocheck|expect-error|ignore)\b/,
  /^(?:(?:istanbul|c8|v8)\s+ignore\b|prettier-ignore\b)/,
  /^\/\s*<(?:reference|amd-module|amd-dependency)\b/,
  /^[#@]\s*source(?:Mapping)?URL=/,
  /^(?:[#@]__(?:PURE|NO_SIDE_EFFECTS)__|webpack[A-Z]\w*\s*:|@vite-ignore\b)/,
  /^@(?:license|preserve)\b/,
];

/**
 * @type {import{"eslint"}.Linter.FlatConfig[]}
 */
export default tseslint.config(
  ...tseslint.configs.recommended,
  eslint.configs.recommended,
  eslintReact.configs.flat.recommended,
  {
    plugins: {
      '@typescript-eslint': tseslint.plugin,
      '@stylistic': stylistic,
      'only-var': onlyVar,
      'prettier': prettierPlugin,
      'react': eslintReact,
      'jsdoc': jsdoc,
      'import': importPlugin,
      'react-hooks': hooksPlugin,
      'postcss-modules': postCssModules,
    },
  },
  {
    ignores: [
      'dist',
      '**/dist',
      '.swc',
      'storybook-static',
      '**/storybook-static',
      '__diff_output__',
      '**/playwright/.cache',
      '**/playwright-report',
      'coverage',
    ],
  },
  {
    languageOptions: {
      globals: {
        ...globals.amd,
        ...globals.browser,
        ...globals.node,
        Promise: false,
        exports: false,
        Set: false,
        Map: false,
        WeakSet: false,
        WeakMap: false,
        React: true,
        NodeJS: true,
        JQueryXHR: true,
        JSONValue: true,
      },
      parserOptions: {
        ...eslintReact.configs.recommended.parserOptions,
      },
    },
  },
  {
    files: ['**/*.{js,ts,tsx,jsx}'],
    settings: {
      'postcss-modules': {
        /**
         * A glob skips the repository when its path has a dot directory.
         */
        include: /\.module\.css$/,
      },
    },
    rules: {
      ...eslintConfigPrettier.rules,
      'postcss-modules/no-undef-class': 'error',
      'postcss-modules/no-unused-class': 'error',

      'prettier/prettier': 'error',

      /**
       * We disable these rules and use analogues via the ts plugin
       */
      'no-unused-vars': 0,
      'no-use-before-define': 0,

      '@typescript-eslint/no-var-requires': 0,
      'no-continue': 0,
      '@typescript-eslint/no-this-alias': 0,
      'no-redeclare': 0,
      'no-undef': 0,

      /**
       * Errors notifications
       */

      'no-unreachable': 2,
      'array-callback-return': 2,
      'curly': 2,
      'dot-location': [2, 'property'],
      'dot-notation': 2,
      'eqeqeq': [2, 'smart'],
      'no-alert': 2,
      'no-caller': 2,
      'no-console': [
        2,
        {
          allow: ['error', 'warn'],
        },
      ],
      'no-else-return': 2,
      'no-empty-function': 2,
      'no-eq-null': 2,
      'no-eval': 2,
      'no-extend-native': [
        2,
        {
          exceptions: ['Object'],
        },
      ],
      'no-extra-bind': 2,
      'no-labels': 2,
      'no-extra-label': 2,
      'no-fallthrough': [2, { allowEmptyCase: true }],
      'no-floating-decimal': 2,
      'no-implied-eval': 2,
      'no-lone-blocks': 2,
      'no-loop-func': 2,
      'no-multi-spaces': 2,
      'no-multi-str': 2,
      'no-new-func': 2,
      'no-new-wrappers': 2,
      'no-proto': 2,
      'no-script-url': 2,
      'no-self-compare': 2,
      'no-sequences': 2,
      'no-throw-literal': 2,
      'no-unused-expressions': 2,
      'no-useless-call': 2,
      'no-useless-concat': 2,
      'no-useless-escape': 2,
      'no-useless-return': 2,
      'radix': [2, 'as-needed'],
      'wrap-iife': [2, 'inside'],
      'yoda': [2, 'never'],
      '@typescript-eslint/no-shadow': [2, { allow: ['require'] }],
      'no-shadow-restricted-names': 2,
      'no-undef-init': 2,
      'no-constant-binary-expression': 2,
      '@typescript-eslint/no-use-before-define': 2,
      '@typescript-eslint/no-unused-vars': [
        2,
        {
          argsIgnorePattern: '^_',
        },
      ],
      '@typescript-eslint/no-redeclare': 2,
      'prefer-const': 2,
      'no-var': 2,
      'consistent-this': [2, 'self', 'modal_ctx'],
      'func-name-matching': [2, 'always'],
      'no-bitwise': 2,
      'no-lonely-if': 2,
      'no-negated-condition': 2,
      'no-new-object': 2,
      'no-nested-ternary': 2,
      'no-unneeded-ternary': 2,
      'no-case-declarations': 2,

      /**
       * Stylistic Issues
       */

      'brace-style': [
        2,
        '1tbs',
        {
          allowSingleLine: true,
        },
      ],
      'block-spacing': 2,
      'comma-dangle': [2, 'only-multiline'],
      '@stylistic/comma-spacing': 2,
      '@stylistic/comma-style': 2,
      '@stylistic/computed-property-spacing': 2,
      /**
       * 'func-call-spacing': 2, // disabled because it is managed in prettier
       */
      'id-length': [
        2,
        {
          min: 1,
          max: 50,
          properties: 'always',
        },
      ],
      '@stylistic/key-spacing': 2,
      '@stylistic/keyword-spacing': 2,
      '@stylistic/linebreak-style': [2, 'unix'],
      'max-depth': [
        2,
        {
          max: 4,
        },
      ],
      'max-len': [
        2,
        {
          code: 120,
          comments: 90,
          ignoreStrings: true,
          ignoreRegExpLiterals: true,
          ignoreTemplateLiterals: true,
        },
      ],
      'max-nested-callbacks': [
        2,
        {
          max: 3,
        },
      ],
      'max-params': [
        2,
        {
          max: 4,
        },
      ],
      'max-statements-per-line': [
        2,
        {
          max: 2,
        },
      ],
      'new-cap': [
        2,
        {
          capIsNewExceptions: ['Deferred', 'QStoJSON'],
          capIsNewExceptionPattern: '^url_params\\..',
        },
      ],
      'new-parens': 2,
      '@typescript-eslint/no-array-constructor': 2,
      '@stylistic/no-mixed-spaces-and-tabs': 2,
      '@stylistic/no-multiple-empty-lines': 2,
      'no-tabs': 2,
      '@stylistic/no-trailing-spaces': 2,
      '@stylistic/no-whitespace-before-property': 2,
      '@stylistic/object-curly-spacing': [2, 'always'],
      '@stylistic/one-var-declaration-per-line': [2, 'initializations'],
      'operator-assignment': 2,
      '@stylistic/operator-linebreak': [
        2,
        'after',
        {
          overrides: {
            '?': 'before',
            ':': 'before',
          },
        },
      ],
      '@stylistic/padded-blocks': [2, 'never'],
      '@stylistic/padding-line-between-statements': [
        2,
        {
          blankLine: 'always',
          prev: '*',
          next: 'return',
        },
        {
          blankLine: 'always',
          prev: ['const', 'let', 'var'],
          next: '*',
        },
        {
          blankLine: 'any',
          prev: ['const', 'let', 'var'],
          next: ['const', 'let', 'var'],
        },
        {
          blankLine: 'always',
          prev: 'directive',
          next: '*',
        },
        {
          blankLine: 'any',
          prev: 'directive',
          next: 'directive',
        },
        {
          blankLine: 'always',
          prev: 'block-like',
          next: '*',
        },
        {
          blankLine: 'always',
          prev: 'multiline-block-like',
          next: '*',
        },
        {
          blankLine: 'always',
          prev: '*',
          next: 'multiline-block-like',
        },
        {
          blankLine: 'always',
          prev: ['break', 'return'],
          next: ['case', 'default'],
        },
      ],
      '@stylistic/quote-props': [2, 'consistent'],
      '@stylistic/quotes': [
        2,
        'single',
        {
          avoidEscape: true,
        },
      ],
      '@stylistic/semi': 2,
      '@stylistic/semi-spacing': 2,
      '@stylistic/semi-style': [2, 'last'],
      '@stylistic/space-before-blocks': 2,
      /**
       * '@stylistic/space-in-parens': 2, // disabled because it is managed in prettier
       */
      '@stylistic/space-infix-ops': 2,
      '@stylistic/space-unary-ops': [
        2,
        {
          words: true,
          nonwords: false,
        },
      ],
      '@stylistic/spaced-comment': [
        2,
        'always',
        {
          block: {
            balanced: true,
          },
        },
      ],
      '@stylistic/switch-colon-spacing': 2,
      'unicode-bom': [2, 'never'],
      /**
       * 'camelcase': [
       *   2,
       *   {
       *     ignoreDestructuring: true,
       *     properties: 'never',
       *     allow: ['lang_id'],
       *   },
       * ],
       */
      'no-constant-condition': [2, { checkLoops: false }],

      /**
       * Warns notifications
       */

      'no-restricted-syntax': [
        /**
         * highlighting the console.warn and console.error
         */
        'warn',
        {
          selector:
            'CallExpression[callee.object.name="console"][callee.property.name="error"]',
          message: 'Use of console.error is discouraged',
        },
        {
          selector:
            'CallExpression[callee.object.name="console"][callee.property.name="warn"]',
          message: 'Use of console.warn is discouraged',
        },
      ],
      '@typescript-eslint/no-explicit-any': 1,

      /**
       * REACT
       */

      'react/prop-types': 0,
      'react/react-in-jsx-scope': 0,
      'react/jsx-handler-names': [
        2,
        {
          checkLocalVariables: true,
          /**
           * on - for methods from props
           * handle - for local methods
           *
           * P.S. the description above is a concept,
           * in fact, the plugin does not understand,
           * where did it come from the props, and where is it locally,
           * because if you do destructuring,
           * then the method from the props becomes local.
           */
          eventHandlerPrefix: 'on|handle',
        },
      ],
      'react/hook-use-state': 2,
      'react/boolean-prop-naming': [
        2,
        { rule: '^(are|is|have|has|should|must|with)[A-Z]([A-Za-z0-9]?)+' },
      ],
    },
  },

  {
    ...mdx.flat,
    rules: {
      'prettier/prettier': 'error',
    },
  },

  /**
   * IMPORTS
   */

  {
    files: ['**/*.{ts,tsx}'],
    settings: {
      'import/parsers': {
        '@typescript-eslint/parser': ['.ts', '.tsx'],
      },
      'import/resolver': {
        typescript: {
          alwaysTryTypes: true,
          project: ['tsconfig.json', 'packages/*/tsconfig.json'],
        },
      },
    },
    rules: {
      'import/no-unresolved': 2,
      'import/order': [
        2,
        {
          'groups': [
            'object',
            'builtin',
            'external',
            'internal',
            'parent',
            'sibling',
            'index',
          ],

          'pathGroups': [
            { pattern: '@ui/**', group: 'external', position: 'after' },

            {
              pattern: '{lib/common/**,lib/utils/**,@utils/**}',
              group: 'internal',
              position: 'after',
            },

            { pattern: '@api/**', group: 'internal', position: 'after' },

            {
              pattern: '@hoc/**',
              group: 'internal',
              position: 'after',
            },

            { pattern: '@hooks/**', group: 'internal', position: 'after' },

            {
              pattern: 'lib/interface/**',
              group: 'internal',
              position: 'after',
            },

            {
              pattern: 'lib/components/**',
              group: 'internal',
              position: 'after',
            },

            {
              pattern: '@components/**',
              group: 'internal',
              position: 'after',
            },

            {
              pattern: '@pages/**',
              group: 'internal',
              position: 'after',
            },

            {
              pattern: './types',
              group: 'sibling',
              position: 'before',
            },

            {
              pattern: './utils/**',
              group: 'sibling',
              position: 'before',
            },

            {
              pattern: './hooks/**',
              group: 'sibling',
              position: 'before',
            },

            {
              pattern: '@svg-sprites/**',
              group: 'sibling',
              position: 'after',
            },

            {
              pattern: '*.(png|jpe?g)',
              patternOptions: { matchBase: true },
              group: 'index',
              position: 'after',
            },

            {
              pattern: '*.css',
              patternOptions: { matchBase: true },
              group: 'index',
              position: 'after',
            },
          ],

          'newlines-between': 'always-and-inside-groups',
          'pathGroupsExcludedImportTypes': ['builtin'],
        },
      ],
    },
  },
  {
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    settings: { react: { version: 'detect' } },
  },
  {
    ...jsxA11y.flatConfigs.recommended,
    files: ['**/*.{jsx,tsx}'],
    rules: {
      ...jsxA11y.flatConfigs.recommended.rules,
      'jsx-a11y/aria-role': WARN_UNTIL_FIXED,
      'jsx-a11y/click-events-have-key-events': WARN_UNTIL_FIXED,
      'jsx-a11y/label-has-associated-control': WARN_UNTIL_FIXED,
      'jsx-a11y/no-noninteractive-element-interactions': WARN_UNTIL_FIXED,
      'jsx-a11y/no-noninteractive-tabindex': WARN_UNTIL_FIXED,
      'jsx-a11y/no-redundant-roles': WARN_UNTIL_FIXED,
      'jsx-a11y/no-static-element-interactions': WARN_UNTIL_FIXED,
    },
  },
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      'react-hooks/rules-of-hooks': WARN_UNTIL_FIXED,
      'react-hooks/exhaustive-deps': WARN_UNTIL_FIXED,
      'import/no-cycle': WARN_UNTIL_FIXED,
      '@typescript-eslint/no-explicit-any': WARN_UNTIL_FIXED,
    },
  },
  {
    /**
     * E2e tests run in Playwright and skip the platforms where the picture is the same.
     */
    ...jest.configs['flat/recommended'],
    files: ['**/*.test.{ts,tsx}'],
    ignores: ['**/*.e2e.test.{ts,tsx}'],
    rules: {
      ...jest.configs['flat/recommended'].rules,
      /**
       * ESLint runs with `--quiet` and hides warnings.
       */
      'jest/no-disabled-tests': 'error',
      'jest/no-focused-tests': 'error',
      'jest/no-conditional-expect': WARN_UNTIL_FIXED,
      'jest/no-identical-title': WARN_UNTIL_FIXED,
    },
  },
  {
    /**
     * `eslint-plugin-jest` checks only unit tests. In an e2e test `only` on
     * any object focuses a test or a group: `test.only`, `test.describe.only`.
     */
    files: ['**/*.e2e.test.{ts,tsx}'],
    rules: {
      'no-restricted-properties': [
        'error',
        {
          property: 'only',
          message: 'A focused test hides the rest of the file.',
        },
      ],
    },
  },
  {
    /**
     * Test helpers declare tests too, so they must not focus or skip them.
     */
    files: ['**/src/tests/unit/*.{ts,tsx}'],
    plugins: { jest },
    rules: {
      'jest/no-disabled-tests': 'error',
      'jest/no-focused-tests': 'error',
      'jest/no-test-prefixes': 'error',
    },
  },
  {
    /**
     * Storybook runs `render` as a component, Playwright fixtures call `use`.
     */
    files: ['**/*.stories.tsx', '**/tests/e2e/**'],
    rules: { 'react-hooks/rules-of-hooks': 'off' },
  },
  {
    /**
     * An `expect` without `await` checks nothing and the test still passes.
     */
    files: ['packages/ui-kit/src/**/*.{ts,tsx}'],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: { '@typescript-eslint/no-floating-promises': WARN_UNTIL_FIXED },
  },
  {
    files: ['packages/ui-kit/src/**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}'],
    plugins: {
      'ui-kit': {
        rules: {
          'relative-component-imports': {
            meta: {
              type: 'problem',
              schema: [],
              messages: {
                useRelative:
                  'Use a relative path for imports within {{component}}.',
              },
            },
            create: (context) => {
              const componentsDir = path.join(
                import.meta.dirname,
                'packages/ui-kit/src/components'
              );
              const [component] = path
                .relative(componentsDir, context.filename)
                .split(path.sep);
              const componentPaths = [
                `@ui-kit/components/${component}`,
                `@kommo-crm/crm-react-ui-kit/${component}`,
                `src/components/${component}`,
                `/src/components/${component}`,
                path.join(componentsDir, component).split(path.sep).join('/'),
              ];
              const checkSource = (node) => {
                const source =
                  node.type === 'TemplateLiteral' &&
                  node.expressions.length === 0
                    ? node.quasis[0].value.cooked
                    : node.value;

                if (typeof source !== 'string' || source.startsWith('.')) {
                  return;
                }

                const [pathname] = source.split(/[?#]/);
                const target = path.posix.normalize(pathname);

                if (
                  componentPaths.some(
                    (prefix) =>
                      target === prefix || target.startsWith(`${prefix}/`)
                  )
                ) {
                  context.report({
                    node,
                    messageId: 'useRelative',
                    data: { component },
                  });
                }
              };

              return {
                ':matches(ImportDeclaration, ExportNamedDeclaration, ExportAllDeclaration, ImportExpression) > .source':
                  checkSource,
                'TSImportType > .argument > .literal': checkSource,
                'TSExternalModuleReference > .expression': checkSource,
                'CallExpression[callee.name="require"] > .arguments:first-child':
                  checkSource,
              };
            },
          },
          'arrow-functions': {
            meta: {
              type: 'suggestion',
              schema: [],
              messages: { useArrow: 'Use an arrow function.' },
            },
            create: (context) => ({
              'FunctionDeclaration, FunctionExpression': (node) => {
                const { parent } = node;

                if (
                  parent.value === node &&
                  ((parent.type === 'MethodDefinition' &&
                    parent.kind === 'constructor') ||
                    parent.kind === 'get' ||
                    parent.kind === 'set')
                ) {
                  return;
                }

                context.report({ node, messageId: 'useArrow' });
              },
            }),
          },
        },
      },
    },
    rules: { 'ui-kit/arrow-functions': 'error' },
  },
  {
    files: [
      'packages/ui-kit/src/components/*/**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}',
    ],
    rules: { 'ui-kit/relative-component-imports': 'error' },
  },
  {
    files: ['packages/ui-kit/src/components/**/*.props.ts'],
    rules: {
      'jsdoc/require-jsdoc': [
        'error',
        {
          contexts: ['TSPropertySignature'],
          require: { FunctionDeclaration: false },
        },
      ],
    },
  },
  {
    files: ['**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx}'],
    plugins: {
      'ui-kit-comments': {
        rules: {
          'jsdoc-block': {
            meta: {
              type: 'layout',
              schema: [],
              messages: { useBlock: 'Use a multi-line JSDoc comment.' },
            },
            create: (context) => ({
              Program: () => {
                for (const comment of context.sourceCode.getAllComments()) {
                  if (comment.type !== 'Line' && comment.type !== 'Block') {
                    continue;
                  }

                  if (
                    comment.type === 'Block' &&
                    comment.value.startsWith('*') &&
                    comment.loc.start.line !== comment.loc.end.line
                  ) {
                    continue;
                  }

                  const value = comment.value.trimStart();

                  if (
                    (comment.type === 'Block' &&
                      comment.value.startsWith('!')) ||
                    commentDirectives.some((directive) => directive.test(value))
                  ) {
                    continue;
                  }

                  context.report({ loc: comment.loc, messageId: 'useBlock' });
                }
              },
            }),
          },
        },
      },
    },
    rules: {
      'ui-kit-comments/jsdoc-block': 'error',
      'jsdoc/multiline-blocks': [
        'error',
        { noSingleLineBlocks: true, singleLineTags: [] },
      ],
    },
  }
);
