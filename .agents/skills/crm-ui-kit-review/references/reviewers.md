# Checklists for the reviewers

Send the common part and one of the four checklists.

## Common part

You did not write this change. Read the range, the contract and the code yourself, then answer every item of your checklist:

| Item | Answer                                  | Evidence                                                                                               |
| ---- | --------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| 1    | yes, no, does not apply, or not checked | the command and its result, the test, the steps, or a `file:line`; for "not checked", what stopped you |

A "no" is a finding when it has one of these three grounds:

1. **A line of the contract is broken.** Quote the line.
2. **A rule from `.agents/rules/` or `AGENTS.md` is broken.** Quote the rule.
3. **A failure that you reproduced.** Give the steps or the failing test, and say what the user or the consumer gets. The input is one that a real page or a real consumer can produce.

For each finding give the place as `file:line`, the ground, what was expected, what happens, and every other place in the range with the same mistake. A failure from ground 3 that the contract does not mention is a question for the user: mark it so.

A suspicion becomes a finding after you reproduce it. Write a temporary test for it, or leave it out. The same goes for the usual suspects:

- "This is slow" needs a measured delay that a person notices.
- "This test may fail one day" needs a run where it failed.
- Copies, unused code, names, shorter ways to write it and comments that repeat the code are the author's step before the review. Leave them there.
- A defect that the base has too, or that comes from a dependency, goes into a separate list "Outside the task". Do not search for more of them.

"No findings" is a full answer: the filled checklist shows the work.

Leave the author's files and git state as they are. For a temporary test or a broken line of source, work in the copy of the repository that you were given. `git checkout`, `restore`, `reset` and `stash` in the author's folder erase work that is not committed.

## Contract

1. Every part, prop, default, state, theme variable and public name of the contract is in the code, with the same name, type and value.
2. The range has no prop, behaviour, variable or export that the contract does not mention. What a rule asks for is not extra.
3. The code does what each scenario says. Go through the scenarios one by one.
4. Every scenario has the test or the story that the contract promises, and it checks this scenario.

## Code

1. Every rule in the files of `.agents/rules/` that match the range holds. Go rule by rule.
2. A controlled component keeps the old value when the owner refuses the new one, and works again after that.
3. Nothing breaks when props change while something is open, when the component unmounts in the middle of an action, and in StrictMode: no error, no listener or timer left.
4. In a released component, the props, the defaults, the DOM, the look and the theme variables are the same as in the base, except for what the contract changes.
5. Every component that uses the changed shared code passes its tests.
6. Each comment is true and describes the current code.

Prove items 2 and 3 with a temporary test when the range has no test for them.

## Tests

1. The test of every main scenario goes red when you break the source in your copy. Break one thing at a time.
2. Every test checks a result of the component, not a value that the test has set itself or that a mock returns.
3. A "does not call X" test also has a case where X is called.
4. The tests use the control that a person sees, not a hidden `input`.
5. Each new picture shows what its title says. Open it.
6. A bug fix has a test that fails without the fix.

## Browser

Start Storybook from your copy on a free port. For each "no", give the exact steps and a picture.

1. **Main use**: every scenario of the contract works with the mouse, with the keyboard only, and with touch.
2. **Design**: each picture from `.contracts/<Name>/images/` matches the same state in the same appearance: sizes, distances, colors, font size and weight. Text may sit 1px away because of font rendering.
3. **Values**: the component holds an empty value, `0`, a very long word, several lines, duplicates, and Thai or Hindi text, whose marks go above and below the line.
4. **Input**: a double click, a press that ends outside, a held key and an input method editor give one correct result.
5. **Focus**: Tab and Shift+Tab go in order, the focus returns after closing, and it is not lost when the focused element disappears.
6. **Surroundings**: a narrow parent, `overflow: hidden`, `overflow: auto`, zoom 200% and a form around the component break neither the component nor the page.
7. **Layers**: inside a modal and inside another popup, Escape and a click outside close the topmost layer only.

Two limits of the whole kit are known: a theme needs `document`, so server rendering fails; two copies of the kit on one page override the styles of each other.
