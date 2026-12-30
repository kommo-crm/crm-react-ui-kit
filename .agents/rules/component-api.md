---
paths:
  - 'packages/ui-kit/src/components/**/*.ts'
  - 'packages/ui-kit/src/components/**/*.tsx'
---

# Component API and behaviour

## Files and imports

- Use relative paths for imports and re-exports between files of the same component directory, including its tests and stories: `../Select` inside `Select/__stories__/`. Imports from other components and packages keep their usual paths.
- Give a `.tsx` file that imports a CSS module a name no other such file has: `CardTitle.tsx`, not `Title.tsx`. The build names the stylesheet after the `.tsx` and puts all of them into one `assets` folder, so a second `Title.tsx` gets `Title2.css` or takes the name of a public stylesheet.

## Props

- In a compound component, put a prop on the part that uses it. The root takes a prop only when the root itself or several parts need it: the text of a field belongs to the field, and a loading state that changes both the field and the list belongs to the root.
- Extend the attributes of the element that is really rendered, through `React.ComponentPropsWithoutRef`.
- Make a prop type as narrow as what the component supports at runtime. A closed set of values is a string-literal union or an internal `const enum`, and a `switch` over it ends with a `never` check: `value satisfies never`.
- Support every value the type allows, such as `0`, a negative number, an empty string, an empty array or `null`.
- Take every text that the component renders itself, accessible names included, from the consumer: one required `labels` object, or a required `aria-label` for the name of the element that receives the rest props. The kit has no translations. ESLint reports a text written in the markup or in a default, but not one that comes through a constant.
- Make a size a separate theme, not a `size` prop: `<Component><Variant>Theme` and `<Component><Variant>SmallTheme`.
- In the JSDoc of a public prop, tell the consumer what the type does not show, and add `@default` when a default exists.

## State

- Support both the controlled and the uncontrolled mode in a stateful component. It stays in the mode it was mounted in.
- Give the props of one state matching names:

  | State                             | Current value | Default             | Callback on change               |
  | --------------------------------- | ------------- | ------------------- | -------------------------------- |
  | The main value                    | `value`       | `defaultValue`      | `onChange`                       |
  | The value of a checkbox           | `isChecked`   | `isDefaultChecked`  | `onChange` with the native event |
  | Any other                         | `<name>`      | `default<Name>`     | `on<Name>Change`                 |
  | For example, the text of an input | `inputValue`  | `defaultInputValue` | `onInputValueChange`             |
  | Any other boolean                 | `isOpen`      | `isDefaultOpen`     | `onOpenChange`, without `is`     |

- Call the callback with the new value (in a checkbox, with the native event) on every change that the component makes, and not when the consumer passes another value.
- Report a state that only the component knows, because no prop sets its current value, once on mount too: the consumer has no other way to learn the first value. The JSDoc of the callback says so.

## Event handlers

- Compose a consumer handler with the internal one: both run, and the internal one respects `event.defaultPrevented`. A spread after an internal handler silently replaces it.

  ```tsx
  <button
    {...rest}
    onClick={(event) => {
      onClick?.(event);

      if (!event.defaultPrevented) {
        toggle();
      }
    }}
  />
  ```

- Run a callback named after one event for that event only: `onClose`, `onSearch`, `onLoadMore`. A callback that reports both opening and closing is `onOpenChange`, not `onOpen`.

## Structure and accessibility

- Share state between the parts of a compound component through `createComponentContext`, and set `displayName` to `Root.Part`.
- Name a part by its role, as Radix does: `Modal.Title`, `Modal.Close`, `Select.Item`. Put the name of the parent part in front only when the role alone does not tell whose part it is: buttons stand in the header and in the footer of a window, so they are `Modal.HeaderActions` and `Modal.FooterActions`. Released names stay.
- When a part renders several nodes, say in the JSDoc of its props which one receives `className`, `ref` and the rest props. A form control puts `className` on its wrapper and the rest on the input.
- Keep an overlay (menu, popup, modal, tooltip) working inside another overlay: an outside click and Escape close the topmost one only, and focus returns to its trigger.
- Use native interactive elements, or give an element the role, name and keyboard behaviour of the matching WAI-ARIA pattern.
- Next to code that relies on private behaviour of Radix or of another component, leave a comment: what it relies on and what breaks on upgrade.
