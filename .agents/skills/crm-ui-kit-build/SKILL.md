---
name: crm-ui-kit-build
description: 'Build a UI kit component from its approved contract: code, themes, unit tests, visual tests, stories, package entries. Use when a contract is approved, or when asked to implement, test, document or fix a component.'
---

# Build a component

The input is an approved contract, `.contracts/<Name>/contract.md`. Without one, start with [`crm-ui-kit-contract`](../crm-ui-kit-contract/SKILL.md). Two kinds of request need no contract, as long as the API and the look stay the same:

- **A bug fix**: do step 1, then steps 3, 4, 7 and 8 for the broken scenario.
- **A single piece**, such as a story or a missing test: do step 1, the step for that piece, and step 8.

The rules in `.agents/rules/` say how the code looks. This skill gives the order of the work, the samples and the traps. `K` below is `packages/ui-kit/src/components`.

## 1. Prepare

1. Read the contract with its `design.md` and `existing-app.md`. If the contract names a design or an existing application and you cannot open it, ask the user for the link or the path now: the review compares the result with the design, and step 6 tries it in the application.
2. Read the rules for the files you will change: `AGENTS.md` lists them.
3. Open the samples that match the contract:

   | You build                           | Look at                                                                         |
   | ----------------------------------- | ------------------------------------------------------------------------------- |
   | A component of one element          | `K/Badge`                                                                       |
   | A compound component                | `K/ForkGroup`, and [references/compound.md](./references/compound.md)           |
   | A trigger with a popup              | `K/DatePicker`, `K/Popup/README.md`                                             |
   | A menu                              | `K/ContextMenu/README.md`                                                       |
   | A form control                      | `K/Switcher`                                                                    |
   | A controlled and uncontrolled value | `K/Stepper`                                                                     |
   | Measurements in a browser           | `Pill Measurements` in `K/Pill/__tests__/Pill.e2e.test.tsx`                     |
   | A choice of theme in a playground   | `CalloutCasePlaygroundItem` in `K/Callout/__tests__/Callout.e2e-playground.tsx` |

4. Run `yarn verify` before the first change.

Done when `yarn verify` passes, or the user knows what failed before you started.

## 2. Create the files

Create the parts and the files from the "Structure" section of the contract. The standard set of files is in [structure.md](../crm-ui-kit-contract/references/structure.md).

Write the types, the themes and the palette variables first: the contract already has their names and values.

Traps:

- `.tsx` files import `React`: the build uses the classic JSX transform. A file without JSX does not import it.
- Import types between `.props.ts`, `.context.ts` and the parts with `import type`, otherwise `import/no-cycle` fails.
- The root class is the component name in snake case: `s.fork_group`.
- Pick a class with a condition, `isOpen && s.open`. ESLint cannot see `s[state]` and reports the classes as unused.
- `useThemeClassName` adds a `<style>` element for each new theme object and never removes it. A theme is a constant outside the component.

Done when `yarn tslint` passes in `packages/ui-kit`.

## 3. Build scenario by scenario

Take the scenarios of the contract one at a time: write a failing test, write the code, see it pass, take the next one. Write the name of the test next to the scenario in the contract.

Run one component with `yarn test <Name>` in `packages/ui-kit`.

Traps:

- `console.error` and `console.warn` fail a test. Fix the cause, such as a missing key or an unknown DOM attribute.
- Radix opens a menu on `pointerdown`. `fireEvent.click` on the trigger does nothing.
- Click the element the user sees. A test that clicks a hidden `input` passes when the visible box is dead.

If the contract turns out to be wrong or silent, stop that scenario and ask. Update the contract with the answer, then go on.

Done when every scenario marked "unit" has a test name next to it, and you have seen each test fail once.

## 4. Take the snapshots

Cover the scenarios marked "e2e", every visual prop and every state. The e2e tests run in Docker, from the root of the repository:

```bash
yarn test:e2e -g "<Name>"
```

```bash
cd packages/ui-kit && yarn test:e2e:update-snapshots -g "<Name>"
```

For an existing component, first run the old snapshots without updating them. Explain each difference with a line of the contract, then update only those cases.

Traps:

- Only `-g` works as a filter. The script drops other flags without a message, and all tests run. It matches a part of a title: `Select` also runs `SelectButton`.
- The name of a snapshot file comes from the first two titles. Use one level of `describe` with a name no other component has: tests in a nested `describe` overwrite one file.
- Playwright passes copies of the props to the playground. Pass a theme or an icon by its name and pick the object inside the playground.
- An open popup does not add height to the page, and the snapshot cuts it off. Give the wrapper in the playground a height.
- Use a long word without `/` and `-`: browsers break a line at them, and the case does not show the overflow.

Done when every "e2e" scenario has a test name next to it, and you have opened every new picture and seen what its title says.

## 5. Write the stories

`Default` shows the main use. Add a story only for a state that the controls cannot show. `Themes.mdx` shows each theme with `ThemeVisualization`. `K/ForkGroup/__stories__` has all three files.

- Text on the screen goes through `i18n.t`. The key is the English text, added to every locale.
- Storybook reads JSDoc at start: restart it after a change to the props.
- `ArgTypes` is empty for a part that only wraps another component. Link to the props of that component instead.
- The page describes the API. Advice on when to use the component belongs to the designers' guide.

Done when you have opened every story and both `.mdx` pages in both appearances, and the console is empty.

## 6. Add it to the package

Follow [component-package](../../rules/component-package.md): `exports`, `typesVersions`, `./assets`, `index.ts`, the README of a compound component, and the check from a packed tarball.

If the contract names an existing application, try the tarball there too. Ask the user before you touch that project. Replace one of the two places from `existing-app.md`, compare before and after, and undo your changes.

Done when a separate project builds with the component and its stylesheet from the tarball, and the trial in the application has a result or a reason why it was skipped.

## 7. Simplify

The tests are green, so the code can now get smaller without a risk. Follow [references/simplify.md](./references/simplify.md): reuse what the kit has, take out what nothing needs, and keep the behaviour, the API and the look.

Do this before the review. The reviewers look for defects and do not report code that could be shorter.

Done when the checks are green again and no snapshot has changed.

## 8. Hand it over for review

1. Run the linters from the root, with no warnings allowed for the new files:

   ```bash
   yarn eslint --max-warnings 0 packages/ui-kit/src/components/<Name>
   yarn stylelint --max-warnings 0 'packages/ui-kit/src/components/<Name>/**/*.module.css'
   yarn verify
   ```

2. Go through each story yourself with the mouse, then with the keyboard only. This finds the plain mistakes before the reviewers spend time on them.
3. Run [`crm-ui-kit-review`](../crm-ui-kit-review/SKILL.md). Its reviewers have not seen your work, and you answer their findings.

A defect outside the task goes into the report, not into the diff.

Done when the review has ended by its own rule.

## 9. Report

Tell the user:

- what was built, and each place where it differs from the contract;
- the report of the review, and what was not checked;
- defects you found outside the task, and copies of the same code in other components.

Commit, push and open a pull request when the user asks for it.
