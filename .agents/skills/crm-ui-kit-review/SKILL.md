---
name: crm-ui-kit-review
description: 'Review a UI kit component with agents that did not write it: the contract, the code, the tests, the behaviour in a browser. Use after a component is built or changed, before its pull request, or when asked to review a component, a branch or a pull request of the UI kit.'
---

# Review a component

The author of a change judges it kindly: they know what the code was meant to do. So each reviewer starts with an empty context and gets the contract instead of the author's explanation.

A reviewer who is asked to find problems always finds some. So each one answers a closed checklist, and a finding needs one of three grounds: a broken line of the contract, a broken rule, or a failure that was reproduced. Reviewers read and run. Only the author edits.

## 1. Fix the range

1. Take the base from the pull request, or the merge base with its target branch. For a component that stands on another open branch, the base is that branch. Without commits, the range is the working tree.
2. List the changed files. A file of another task means a wrong base.
3. Run `yarn verify` and the e2e tests of the component. Fix what is red before you call the reviewers: they are for what the checks cannot see.
4. Give every reviewer that runs code its own copy with the dependencies installed, such as a `git worktree`, and run one test there. A subagent often has no permission to make a copy, and then it only reads: half of the checklist stays without an answer.

Leave the code as it is until every reviewer has answered.

Done when every file in the range belongs to this task, the checks are green, and a test runs in each copy.

## 2. Send the reviewers

Start them in parallel, each in its own subagent:

| Reviewer | Question                                                    | Skip when                             |
| -------- | ----------------------------------------------------------- | ------------------------------------- |
| Contract | Is it what was agreed, no less and no more?                 | There is no contract                  |
| Code     | Is it correct, compatible, and within the rules?            | Only tests or stories changed         |
| Tests    | Would the tests notice if it broke?                         | Only stories changed                  |
| Browser  | Does it survive real use, and does it look like the design? | Nothing the user sees or does changed |

Give each one the common part and its checklist from [references/reviewers.md](./references/reviewers.md), the range, the path to `.contracts/<Name>/`, the results of the checks, and the findings declined in earlier rounds. Keep your own doubts and explanations out of the prompt: they steer the reviewer to your conclusion.

For a fix of a few lines, one reviewer takes the items of all four checklists that apply. If you cannot start a subagent, ask the user to run this skill in a new session.

Done when every reviewer that you did not skip has answered every item of its checklist.

## 3. Test the findings

1. Drop a finding without a ground: no quote and nothing reproduced.
2. A quote: open the contract or the rule, and check that it says so and that it applies to this code.
3. A reproduced failure: repeat the steps. If you wrote the change yourself, give this to one more fresh subagent.

Merge the findings with the same cause.

Done when each finding is confirmed or refuted by a command, a quote or a line of the contract.

## 4. Answer every finding

| The finding is                                                          | What to do                                                                                       |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| A defect                                                                | Write a failing test, fix the cause, then look for the same mistake in the rest of the component |
| A failure that the contract does not cover, or an error in the contract | Ask the user, and update the contract with the answer                                            |
| Not a defect                                                            | Decline it with the evidence, and give the evidence to the next round                            |
| Older than this change, or outside the task                             | Put it into the report                                                                           |

Done when no finding is left without an answer.

## 5. Decide on another round

- Repeat only when you changed code. The next round reads only the new changes, and only with the reviewers whose findings led to them.
- After a fix, go through the whole Browser checklist again, not only the item that failed.
- When a finding asks to undo an earlier fix, ask the user once and write the decision down.
- After three rounds, stop and show the user what keeps coming back. The cause is then in the structure or in the contract, and more fixes will not reach it.

The review ends when a round brings nothing that you fix. Then remove the copies of the reviewers.

## 6. Report

Start with the numbers: how many findings, dropped without a ground, fixed, declined, open. Then:

- **Fixed**: the defect and the name of its test.
- **Declined**: the finding and the evidence.
- **Open**: the questions for the user.
- **Outside the task**: older defects.
- **Not checked**: the items of the checklists without an answer, and why.

A suspicion that nobody reproduced stays out of the report.

With no findings, say so and show the filled checklists.

If the same mistake came up in several places, suggest one line for a linter or for `.agents/rules/`, so that the next review does not have to find it. If an item of a checklist brings only findings that you decline, suggest to change or remove it.
