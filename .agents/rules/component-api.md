---
paths:
  - 'packages/ui-kit/src/components/**/*.ts'
  - 'packages/ui-kit/src/components/**/*.tsx'
---

# Component API and behaviour

- Use relative paths for imports and re-exports between files in the same component directory, including its tests and stories. For example, inside `Select/__stories__/`, import the component from `../Select`. Imports from other components and packages keep their usual paths.
- A `.tsx` file that imports a CSS module has a name no other such file has, for example `CardTitle.tsx`, not `Title.tsx`. The build names the stylesheet after the `.tsx` and puts all of them into one `assets` folder, so a second `Title.tsx` gets `Title2.css` or takes the name of a public stylesheet.
- When a part renders several nodes, the JSDoc of its props says which one receives `className`, `ref` and the rest props. A form control puts `className` on its wrapper and the rest on the input.
- A consumer handler is composed with the internal one: both run, and the internal one respects `event.defaultPrevented`. A spread after an internal handler silently replaces it.
- The props type extends the attributes of the element that is really rendered, through `React.ComponentPropsWithoutRef`.
- A prop type is as narrow as what the component supports at runtime: a closed set of values is a string-literal union or an internal `const enum`, and every value the type allows works, such as `0`, a negative number, an empty string, an empty array or `null`. A switch over a closed set ends with a `never` check.
- A stateful component supports both the controlled and the uncontrolled mode and stays in the mode it was mounted in.
- The props of one state have matching names: the state, its default and the callback on change. The callback gets the new value and runs on every change that the component makes, not when the consumer passes another value.
  - The main value: `value`, `defaultValue`, `onChange`. In a checkbox: `isChecked`, `isDefaultChecked` and `onChange` with the native event.
  - Any other state: `<name>`, `default<Name>`, `on<Name>Change`, for example `inputValue`, `defaultInputValue`, `onInputValueChange`.
  - A boolean state keeps `is` in the props and drops it in the callback: `isOpen`, `isDefaultOpen`, `onOpenChange`.
  - A state that only the component knows, because no prop sets its current value, is also reported once on mount: the consumer has no other way to learn the first value. The JSDoc of the callback says so.
- A callback named after one event runs for that event only: `onClose`, `onSearch`, `onLoadMore`. A callback that reports both opening and closing is `onOpenChange`, not `onOpen`.
- A size is a separate theme, not a `size` prop: `<Component><Variant>Theme` and `<Component><Variant>SmallTheme`.
- The JSDoc of a public prop tells the consumer what the type does not show, plus `@default` when a default exists.
- What is released stays compatible: the type and the default of a prop, the DOM output, the look, and the names of theme variables, even those that break a rule. A planned breaking change is marked at its place in the code with `// @uikit-v2 Issue: #<number>`, or `/* … */` in CSS.
- Code that relies on private behaviour of Radix or of another component carries a comment next to it: what it relies on and what breaks on upgrade.
- Parts of a compound component share state through `createComponentContext` and set `displayName` to `Root.Part`.
- An overlay (menu, popup, modal, tooltip) works inside another overlay: an outside click and Escape close the topmost one only, and focus returns to its trigger.
- Interactive elements are native elements or carry the role, name and keyboard behaviour of the matching WAI-ARIA pattern.
