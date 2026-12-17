---
paths:
  - "packages/ui-kit/src/components/**/__tests__/**"
  - "packages/ui-kit/src/components/**/__stories__/**"
---

# Component tests and stories

- Every visual prop and every state a user can reach (hover, focus-visible, active, disabled, open, invalid) has an e2e case.
- A snapshot proves what its name says: the state is visible in the picture, and the case fails when the state breaks.
- Each component has e2e cases with heavy content: a long word, several lines, a narrow parent.
- Combinations that render the same picture are collapsed into one. A component without platform-specific rendering is snapshotted on one platform, the rest are skipped with `test.skip`.
- Every public component and every part of a compound one calls `itFollowsComponentContract`: it covers `ref`, `className`, rest props, `displayName`, the consumer handler and accessibility.
- Other unit tests cover what a snapshot cannot: keyboard, the controlled and the uncontrolled mode, edge values.
- A bug fix comes with a test that fails without the fix.
- The `USAGE` snippet renders the same result as the Default story and imports from the public entry point.
- A label shown in a story has a key in every locale of `packages/storybook/locales`.
