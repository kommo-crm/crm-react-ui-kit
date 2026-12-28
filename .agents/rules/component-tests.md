---
paths:
  - 'packages/ui-kit/src/components/**/__tests__/**'
  - 'packages/ui-kit/src/components/**/__stories__/**'
---

# Component tests and stories

A component comes with `<Name>.test.tsx`, `<Name>.e2e.test.tsx` and `<Name>.stories.tsx`.

## Every test

- Make sure that every test, snapshot and measurement fails when the behaviour in its title breaks: break the source once, see it fail, then revert.
- Add a test that fails without the fix to every bug fix.
- In a "does not call X" test, also show a case where X is called.

## Unit tests

- Call `itFollowsComponentContract` for every part with `forwardRef`.
- Cover what neither a snapshot nor `itFollowsComponentContract` can: the internal handler that runs next to the consumer one, keyboard, the controlled and the uncontrolled mode, edge values.

## E2e tests

- Give a case to every visual prop and to every state a user can reach: hover, focus-visible, active, disabled, open, invalid.
- Add cases with heavy content to each component: a long word, several lines, a narrow parent.
- Collapse combinations that render the same picture into one.
- Snapshot a new component without platform-specific rendering on one platform and skip the rest with `test.skip`. The same goes for a new case of an existing component.
- Keep the snapshots a component already has: the cases, their names and their platforms. A change to the component retakes only the pictures it changes.
- In a font measurement, expect a font the test page does not set: `playwright/index.css` gives every element `font-family: PT Sans`, so a check for `PT Sans` passes whatever the component does.

## Stories

- Make the `USAGE` snippet render the same result as the Default story and import from the public entry point.
- Add a key for every label shown in a story to every locale of `packages/storybook/locales`.
