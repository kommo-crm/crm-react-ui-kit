# Simplify the change

The first version that works carries leftovers: a helper the kit already has, a parameter from an earlier idea, a second test of the same case. This pass takes them out. The behaviour, the API, the DOM and the look stay the same, and the green tests prove it.

Work only on the files of this change. If you can start a subagent, give it this file, the range and the contract: a fresh reader sees the leftovers better than the author.

## Four questions

Ask each one about every changed file.

1. **Does the kit already have it?** Search for every helper, hook, constant and test mock that the change adds: `packages/ui-kit/src/lib`, `src/hooks`, `src/tests`, then the other components. Use the existing one. When the copy lives in another component, leave that component alone and name both places in the report.
2. **Does anything need it?** Take out a parameter that nobody passes, a branch that no scenario reaches, a type or an export that nobody uses, a comment that repeats the code.
3. **Does the work repeat for nothing?** Calculate a value while rendering instead of storing it and keeping it in step with an effect. Move out of a render, a scroll or a pointer handler what the result does not depend on.
4. **Is it fixed at the cause?** Replace a workaround when the cause is in the files of this change.

Tests count too. Before you delete a test that looks like a repeat, break the source and see the other test fail for the same reason.

## What stays

- Code whose reason is written next to it, or that a rule or the contract asks for.
- Two similar pieces that change for different reasons.
- Readable code: fewer lines are not the goal. A nested ternary is not simpler than two `if`.

## Prove it

Run `yarn test <Name>` after each edit, and undo an edit that turns a test red. At the end run `yarn verify` and the e2e tests of the component, without updating the snapshots: a changed picture means a changed look.

Done when every changed file has an answer to the four questions and all the checks are green. "Nothing to simplify" is a full answer.
