# Working on the React UI kit

Components, their tests and their stories live together under `packages/ui-kit/src/components/<Name>/`. The Storybook app lives in `packages/storybook/`. See the [root README](./README.md) for setup and workspace commands.

Before you change a file, read the rule for its type:

- `.ts`, `.tsx`: [component API and behaviour](./.agents/rules/component-api.md)
- `.css`, `.theme.ts`, `.themes.ts`: [component styles and themes](./.agents/rules/component-styles.md)
- `package.json`, `vite.config.ts`, a component `index.ts` or `README.md`: [package surface](./.agents/rules/component-package.md)
- `__tests__`, `__stories__`: [component tests and stories](./.agents/rules/component-tests.md)

The [skills](./.agents/skills/) give the steps and the templates of a task. Where a skill and a rule differ, follow the rule.
