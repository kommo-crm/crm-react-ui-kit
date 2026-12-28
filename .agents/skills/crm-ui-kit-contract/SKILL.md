---
name: crm-ui-kit-contract
description: 'Agree the contract of a UI kit component before its code: structure, props, themes, states, behaviour. Use when asked to add a component, to change the API or the look of an existing one, or to write or revise a component contract.'
---

# Component contract

A contract describes the component that will be built. The user approves it, and [`crm-ui-kit-build`](../crm-ui-kit-build/SKILL.md) implements it. The only files this skill writes are in `.contracts/<Name>/`.

A bug fix that keeps the API and the look needs no contract.

## 1. Ask for the sources

Ask for both in one message, and wait for the answer:

1. **The design**: a link to the frame or the page with the component.
2. **The existing application**: a project where this component, or something close to it, already works. A local path or a repository. Its call sites show which props and states people really need.

"There is none" is a good answer to either. If the request does not say what the component is for, ask that too.

Done when each source is a link, a path or "none", in the user's words.

## 2. Collect the facts

- **Design**, if there is one: follow [references/design.md](./references/design.md).
- **Existing application**, if there is one: follow [references/existing-app.md](./references/existing-app.md).
- **The kit**, always: read [component API](../../rules/component-api.md) and [component themes](../../rules/component-themes.md), then find the closest components in `packages/ui-kit/src/components/`.

The three do not depend on each other: run them in parallel when you can.

Done when you can name the closest kit components, and every fact from the other two sources has a link or a `file:line`.

## 3. Choose the kind

Take the first that fits, and write down the evidence:

1. **A theme of an existing component**: the parts and the behaviour are the same, only values differ.
2. **A component on top of an existing one**: the behaviour is there (a menu, a popup, a text field), the parts or the look are new.
3. **A component of its own**: name the closest one and what it lacks.

## 4. Design the structure

Decide on the parts, the files and the public names: follow [references/structure.md](./references/structure.md). A theme of an existing component skips this step.

Done when every element of the design belongs to a part or is drawn by the kit, and each part has an answer to all six questions.

## 5. Put each thing in its place

| What the sources show                                    | Where it goes                                             |
| -------------------------------------------------------- | --------------------------------------------------------- |
| A size or a variant                                      | A separate theme                                          |
| A color, a distance, a font                              | A theme variable                                          |
| A color that comes from data, such as the color of a tag | A prop: `backgroundColor: string`                         |
| A state CSS can see: hover, focus, disabled              | A pseudo-class or an attribute, and a theme variable      |
| A state only the consumer knows                          | An `is*` prop                                             |
| Text, an icon, nested elements                           | `children`. Two separate contents make two parts          |
| Text the component itself renders                        | One required `labels` object: the kit has no translations |
| A native attribute                                       | The rest props. The contract does not list it             |

A prop with the same meaning as a prop of another kit component takes its name and its default.

Done when you can say for each prop why no other row of the table covers it.

## 6. List the scenarios

A scenario is an action, the expected result, and the way to check it: unit test, e2e test or by hand. Go through every line that applies:

- mouse, touch, keyboard, and where the focus goes;
- controlled and uncontrolled;
- edge values: `null`, `0`, an empty string, an empty list, a very long list;
- a long word, several lines, a narrow parent;
- inside a form: submit and reset;
- inside a modal and inside another popup; the topmost layer closes first;
- data that arrives late: loading, an error, a new value while the user is editing.

Two more rules keep the list honest:

- When both the user and the data can change one state, write a table of the combinations.
- When the component picks a side or a direction, write a case for each one.

Actions that run the same handler, such as a click and Enter on a button, share one row.

## 7. Write the contract

Fill in [references/template.md](./references/template.md) and save it as `.contracts/<Name>/contract.md`. Git ignores this folder: the contract links to a private design and to another project.

- Describe the result as it will be. The history of decisions stays in the conversation.
- Write the text in the language of the user, and the code, the names and the JSDoc in English.
- Give every value a source: a link to the design frame, a `file:line`, or a row in "Decided without the design".
- Measure a number that describes today's component. Adding up paddings in your head misses borders and line heights.

Then read it once as a whole and look for contradictions: a part without props, a prop without a scenario, a state without a theme variable, two sections that disagree.

## 8. Agree on it

Show the contract, then go through the open questions one at a time. For each: what the user of the component sees, the options, what the design and the existing application do, and your own answer. Write the decision into the contract as a fact and remove the question.

The contract is approved when no open question is left and the user says yes to the whole of it. An answer to one question is not an approval. After the yes, continue with `crm-ui-kit-build`.
