# Working on the Kommo React UI Kit

Components, their tests and their stories live together under `packages/ui-kit/src/components/<Name>/`. The Storybook app lives in `packages/storybook/`. See the [root README](./README.md) for setup and workspace commands.

Before editing a component, read the rules that apply to the files you will change. Each rule lists its file patterns under `paths`.

- [Component API and behaviour](./.agents/rules/component-api.md) covers props, refs, event handlers and TypeScript types.
- [Component styles and themes](./.agents/rules/component-styles.md) covers CSS variables, theme overrides and layout.
- [Package surface](./.agents/rules/component-package.md) covers public exports, stylesheets and checking imports from a packed consumer.
- [Component tests and stories](./.agents/rules/component-tests.md) covers unit tests, visual tests and Storybook cases.

For task-specific instructions, use the matching [repository skill](./.agents/skills/). For a new component from start to finish, use the [full component workflow](./.agents/skills/crm-ui-kit-full-component/SKILL.md).
