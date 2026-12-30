# Working on the React UI kit

Components, their tests and their stories live together under `packages/ui-kit/src/components/<Name>/`. The Storybook app lives in `packages/storybook/`. See the [root README](./README.md) for setup and workspace commands.

This repository is public: code, commits and pull requests describe the behaviour and do not name private projects, their paths, tickets or designs.

## Compatibility

What is released stays compatible: the type and the default of a prop, the DOM output, the look, and the names of theme variables, even those that break a rule. Mark a planned breaking change at its place in the code with `// @uikit-v2 Issue: #<number>`, or `/* @uikit-v2 Issue: #<number> */` in CSS.

## Rules

Before you change a file, read every rule that matches it:

- `.ts`, `.tsx` of a component: [component API and behaviour](./.agents/rules/component-api.md)
- `.css` of a component: [component styles](./.agents/rules/component-styles.md) and [component themes](./.agents/rules/component-themes.md)
- `.theme.ts`, `.themes.ts`, `theme.css`: [component themes](./.agents/rules/component-themes.md)
- `package.json`, `vite.config.ts`, a component `index.ts` or `README.md`: [package surface](./.agents/rules/component-package.md)
- `__tests__`, `__stories__`, `packages/storybook/locales`: [component tests and stories](./.agents/rules/component-tests.md)
- `eslint/`, `eslint.config.mjs`: [custom ESLint rules](./.agents/rules/eslint-rules.md)
- any `.ts`, `.tsx` or `.css`: [comments](./.agents/rules/comments.md)

The [skills](./.agents/skills/) give the steps and the templates of a task. Where a skill and a rule differ, follow the rule.
