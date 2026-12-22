---
paths:
  - 'packages/ui-kit/src/components/**/__tests__/**'
  - 'packages/ui-kit/src/components/**/__stories__/**'
---

# Component tests and stories

- A component comes with `<Name>.test.tsx`, `<Name>.e2e.test.tsx` and `<Name>.stories.tsx`.
- Every part with `forwardRef` has an `itFollowsComponentContract` call.
- Every visual prop and every state a user can reach (hover, focus-visible, active, disabled, open, invalid) has an e2e case.
- A snapshot proves what its name says: the state is visible in the picture, and the case fails when the state breaks.
- Each component has e2e cases with heavy content: a long word, several lines, a narrow parent.
- Combinations that render the same picture are collapsed into one. A new component without platform-specific rendering is snapshotted on one platform, the rest are skipped with `test.skip`; so is a new case of an existing component.
- The snapshots a component already has stay: the cases, their names and their platforms are kept. A change to the component retakes only the pictures it changes.
- Unit tests cover what neither a snapshot nor `itFollowsComponentContract` can: the internal handler that runs next to the consumer one, keyboard, the controlled and the uncontrolled mode, edge values.
- A bug fix comes with a test that fails without the fix.
- Every test and every measurement fails when the behaviour in its title breaks: break the source once, see it fail, then revert. A "does not call X" test also shows a case where X is called.
- A font measurement expects a font the test page does not set: `playwright/index.css` gives every element `font-family: PT Sans`, so a check for `PT Sans` passes whatever the component does.
- The `USAGE` snippet renders the same result as the Default story and imports from the public entry point.
- A label shown in a story has a key in every locale of `packages/storybook/locales`.
