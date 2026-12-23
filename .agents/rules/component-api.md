---
paths:
  - 'packages/ui-kit/src/components/**/*.ts'
  - 'packages/ui-kit/src/components/**/*.tsx'
---

# Component API and behaviour

- Use relative paths for imports and re-exports between files in the same component directory, including its tests and stories. For example, inside `Select/__stories__/`, import the component from `../Select`. Imports from other components and packages keep their usual paths.
- When a part renders several nodes, the JSDoc of its props says which one receives `className`, `ref` and the rest props. A form control puts `className` on its wrapper and the rest on the input.
- A consumer handler is composed with the internal one: both run, and the internal one respects `event.defaultPrevented`. A spread after an internal handler silently replaces it.
- The props type extends the attributes of the element that is really rendered, through `React.ComponentPropsWithoutRef`.
- A prop type is as narrow as what the component supports at runtime. Every value the type allows works: `0`, negative numbers, an empty string, an empty array, `null`.
- Use a string-literal union for a closed set of values (for example, `'up' | 'down'`) or an internal `const enum` for named members. A switch that handles every member uses a `never` check so adding a member exposes missing cases. Keep open-ended strings such as labels and IDs typed as `string`. Narrow external input to the closed type only after validating its value.
- A stateful component supports both the controlled and the uncontrolled mode and stays in the mode it was mounted in.
- The props of one state have matching names: the state, its default and the callback on change. The callback gets the new value and runs on every change that the component makes, not when the consumer passes another value.
  - The main value: `value`, `defaultValue`, `onChange`. In a checkbox: `isChecked`, `isDefaultChecked` and `onChange` with the native event.
  - Any other state: `<name>`, `default<Name>`, `on<Name>Change`, for example `inputValue`, `defaultInputValue`, `onInputValueChange`.
  - A boolean state keeps `is` in the props and drops it in the callback: `isOpen`, `isDefaultOpen`, `onOpenChange`.
- A callback named after one event runs for that event only: `onClose`, `onSearch`, `onLoadMore`. A callback that reports both opening and closing is `onOpenChange`, not `onOpen`. `ContextMenu` keeps its published `onOpen`.
- A size is a separate theme, `<Component>Theme` and `<Component>SmallTheme`, not a `size` prop, as in `Checkbox` and `ButtonIcon`.
- Every public prop has JSDoc that tells the consumer what the type does not show, plus `@default` when a default exists.
- Write ordinary JS and TS comments as multi-line JSDoc blocks, including comments inside functions and at the end of a line. Keep tool directives such as `@ts-expect-error` and `eslint-disable-next-line` in their required syntax.
- The type of an existing public prop, its default and its DOM output stay backward compatible. A planned breaking change is marked `@uikit-v2 Issue: #<number>` at its place in the code.
- Code that relies on private behaviour of Radix or of another component carries a comment next to it: what it relies on and what breaks on upgrade.
- Parts of a compound component share state through `createComponentContext` and set `displayName` to `Root.Part`.
- An overlay (menu, popup, modal, tooltip) works inside another overlay: an outside click and Escape close the topmost one only, and focus returns to its trigger.
- Interactive elements are native elements or carry the role, name and keyboard behaviour of the matching WAI-ARIA pattern.
