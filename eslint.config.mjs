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
import compat from 'eslint-plugin-compat';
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
 * The `@uikit-v2` marker stays out of JSDoc, which is published in the prop docs.
 */
const commentDirectives = [
  /^(?:eslint(?:$|\s|-disable\b|-enable\b|-env\b)|(?:globals?|exported)\s)/,
  /^@ts-(?:check|nocheck|expect-error|ignore)\b/,
  /^(?:(?:istanbul|c8|v8)\s+ignore\b|prettier-ignore\b)/,
  /^\/\s*<(?:reference|amd-module|amd-dependency)\b/,
  /^[#@]\s*source(?:Mapping)?URL=/,
  /^(?:[#@]__(?:PURE|NO_SIDE_EFFECTS)__|webpack[A-Z]\w*\s*:|@vite-ignore\b)/,
  /^@(?:license|preserve)\b/,
  /^@uikit-v2 Issue: #\d+\s*$/,
];

/**
 * Class and object methods, constructors, getters and setters.
 */
const isMethod = (node) =>
  node.parent.value === node &&
  (node.parent.type === 'MethodDefinition' ||
    node.parent.method ||
    node.parent.kind === 'get' ||
    node.parent.kind === 'set');

/**
 * Implementation of a function that has overload signatures next to it.
 */
const isOverloaded = (node) => {
  const statement = node.parent.type.startsWith('Export') ? node.parent : node;
  const siblings = statement.parent.body;

  return (
    node.type === 'FunctionDeclaration' &&
    Array.isArray(siblings) &&
    siblings.some((sibling) => {
      const declaration = sibling.declaration ?? sibling;

      return (
        declaration.type === 'TSDeclareFunction' &&
        declaration.id?.name === node.id?.name
      );
    })
  );
};

/**
 * Attributes whose text a person sees or a screen reader reads.
 */
const textAttributes = new Set([
  'alt',
  'aria-description',
  'aria-label',
  'aria-placeholder',
  'aria-roledescription',
  'aria-valuetext',
  'placeholder',
  'title',
]);

const hasWord = (text) => /\p{L}{2}/u.test(text);

/**
 * Texts that an expression can give as its value. The condition of a ternary
 * is not one of them: `typeof children === 'string'` compares a string.
 */
const getBuiltInTexts = (node) => {
  switch (node?.type) {
    case 'Literal':
      return typeof node.value === 'string' && hasWord(node.value)
        ? [node]
        : [];
    case 'TemplateLiteral':
      return node.quasis.some((quasi) => hasWord(quasi.value.cooked))
        ? [node]
        : node.expressions.flatMap(getBuiltInTexts);
    case 'BinaryExpression':
      return node.operator === '+'
        ? [...getBuiltInTexts(node.left), ...getBuiltInTexts(node.right)]
        : [];
    case 'TSAsExpression':
    case 'TSSatisfiesExpression':
    case 'JSXExpressionContainer':
      return getBuiltInTexts(node.expression);
    case 'ConditionalExpression':
      return [
        ...getBuiltInTexts(node.consequent),
        ...getBuiltInTexts(node.alternate),
      ];
    case 'LogicalExpression':
      return [...getBuiltInTexts(node.left), ...getBuiltInTexts(node.right)];
    default:
      return [];
  }
};

const mentionsV2Marker = (comment) => comment.value.includes('@uikit-v2');

/**
 * Text of a comment without its delimiters, line by line.
 */
const getCommentLines = ([comment, ...rest]) => {
  const lines =
    comment.type === 'Line'
      ? [comment, ...rest].map(({ value }) => value.replace(/^\s/, ''))
      : comment.value.split('\n').map((line) => line.replace(/^\s*\*?\s?/, ''));

  return lines
    .join('\n')
    .replace(/^\s*\n|\s+$/g, '')
    .split('\n');
};

/**
 * Rewrites a comment that stands on its own lines. A comment next to code needs
 * a new place, and one next to the `@uikit-v2` marker can be a part of it, so
 * the author moves both.
 */
const fixToJsdocBlock = (sourceCode, group) => {
  const first = group[0];
  const last = group.at(-1);
  const firstLine = sourceCode.lines[first.loc.start.line - 1];
  const before = firstLine.slice(0, first.loc.start.column).trim();
  const after = sourceCode.lines[last.loc.end.line - 1]
    .slice(last.loc.end.column)
    .trim();
  const isAlone = !before && !after;
  const isJsxComment = before === '{' && after === '}';
  const isNextToMarker = sourceCode
    .getAllComments()
    .some(
      (comment) =>
        mentionsV2Marker(comment) &&
        comment.loc.end.line >= first.loc.start.line - 1 &&
        comment.loc.start.line <= last.loc.end.line + 1
    );
  const lines = getCommentLines(group);
  const text = lines.join('\n');

  if (
    (!isAlone && !isJsxComment) ||
    isNextToMarker ||
    !text ||
    text.includes('*/')
  ) {
    return null;
  }

  const indent = firstLine.match(/^\s*/)[0];
  const block = [
    '/**',
    ...lines.map((line) => `${indent} * ${line}`.trimEnd()),
    `${indent} */`,
  ].join('\n');

  return (fixer) =>
    fixer.replaceTextRange([first.range[0], last.range[1]], block);
};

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
      /**
       * `DropdownList` sets the role of its `ul` explicitly.
       */
      'jsx-a11y/no-redundant-roles': ['error', { ul: ['list'] }],
      'jsx-a11y/no-static-element-interactions': WARN_UNTIL_FIXED,
    },
  },
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      'react-hooks/rules-of-hooks': 'error',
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
     * A playground has no `expect`, and its effects cannot await a promise.
     */
    files: ['packages/ui-kit/src/**/*.{ts,tsx}'],
    ignores: ['**/*.e2e-playground.tsx'],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: { '@typescript-eslint/no-floating-promises': 'error' },
  },
  {
    /**
     * Browser APIs that the versions in `.browserslistrc` do not have.
     */
    files: ['packages/ui-kit/src/**/*.{ts,tsx}'],
    ignores: ['**/__tests__/**', '**/__stories__/**', '**/src/tests/**'],
    plugins: { compat },
    rules: { 'compat/compat': WARN_UNTIL_FIXED },
  },
  {
    files: ['packages/ui-kit/src/**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}'],
    plugins: {
      'ui-kit': {
        rules: {
          'arrow-functions': {
            meta: {
              type: 'suggestion',
              schema: [],
              messages: { useArrow: 'Use an arrow function.' },
            },
            create: (context) => ({
              'FunctionDeclaration, FunctionExpression': (node) => {
                if (node.generator || isMethod(node) || isOverloaded(node)) {
                  return;
                }

                context.report({ node, messageId: 'useArrow' });
              },
            }),
          },
          'no-built-in-text': {
            meta: {
              type: 'problem',
              schema: [],
              messages: {
                takeFromConsumer:
                  'The kit has no translations: take this text from the consumer, usually through `labels`.',
              },
            },
            create: (context) => {
              const report = (value) => {
                for (const node of getBuiltInTexts(value)) {
                  context.report({ node, messageId: 'takeFromConsumer' });
                }
              };

              return {
                'JSXAttribute': (node) => {
                  if (textAttributes.has(node.name.name)) {
                    report(node.value);
                  }
                },
                'ObjectPattern > Property > AssignmentPattern': (node) => {
                  const { key, computed } = node.parent;

                  if (!computed && textAttributes.has(key.value ?? key.name)) {
                    report(node.right);
                  }
                },
                'JSXText': (node) => {
                  if (hasWord(node.value)) {
                    context.report({ node, messageId: 'takeFromConsumer' });
                  }
                },
                ':matches(JSXElement[openingElement.name.name!="style"], JSXFragment) > JSXExpressionContainer':
                  report,
              };
            },
          },
        },
      },
    },
    rules: { 'ui-kit/arrow-functions': 'error' },
  },
  {
    files: ['packages/ui-kit/src/**/*.tsx'],
    ignores: ['**/__tests__/**', '**/__stories__/**', '**/src/tests/**'],
    rules: { 'ui-kit/no-built-in-text': 'error' },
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
              fixable: 'code',
              schema: [],
              messages: {
                useBlock: 'Use a multi-line JSDoc comment.',
                markerFormat:
                  'Write the marker as `// @uikit-v2 Issue: #N`: JSDoc is published in the prop docs.',
              },
            },
            create: (context) => ({
              Program: () => {
                const groups = [];

                for (const comment of context.sourceCode.getAllComments()) {
                  if (comment.type !== 'Line' && comment.type !== 'Block') {
                    continue;
                  }

                  if (
                    comment.type === 'Block' &&
                    /^\s*\*\s*@uikit-v2\b/m.test(comment.value)
                  ) {
                    context.report({
                      loc: comment.loc,
                      messageId: 'markerFormat',
                    });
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

                  if (/^@uikit-v2\b/.test(value)) {
                    context.report({
                      loc: comment.loc,
                      messageId: 'markerFormat',
                    });
                    continue;
                  }

                  const group = groups.at(-1);
                  const previous = group?.at(-1);

                  if (
                    previous?.type === 'Line' &&
                    comment.type === 'Line' &&
                    previous.loc.start.line === comment.loc.start.line - 1 &&
                    previous.loc.start.column === comment.loc.start.column
                  ) {
                    group.push(comment);
                  } else {
                    groups.push([comment]);
                  }
                }

                for (const group of groups) {
                  context.report({
                    loc: {
                      start: group[0].loc.start,
                      end: group.at(-1).loc.end,
                    },
                    messageId: 'useBlock',
                    fix: fixToJsdocBlock(context.sourceCode, group),
                  });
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
