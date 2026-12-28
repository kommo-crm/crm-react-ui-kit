---
paths:
  - 'packages/ui-kit/src/components/**/*.css'
---

# Component styles

## Values

- Put a color from data into its own property such as `border-color`, not into the `border` shorthand: an invalid color drops the whole declaration, and the border disappears.

## Selectors

- Write a component selector as one class plus, when needed, the state of the element: a pseudo-class or an attribute, such as `:hover`, `[hidden]` or `[data-state='open']`. A consumer then overrides any style with a single class and repeats the state on it.

  ```css
  /* Good */
  .title:hover {
  }
  .title[data-state='open'] {
  }

  /* Bad: a single class of the consumer loses to it */
  .card .title {
  }
  ```

- Keep hover styles from sticking after a tap on a touch device.

## Layout

- Make the layout survive real content: a long word, several lines, a narrow parent, an empty slot. Flex children that hold text have `min-width: 0`.
- Inside a parent with `overflow: auto`, a component does not make the parent scroll.
- A slot such as an icon or a close button keeps its size and does not stretch a single-line component.
- Set spacing only between elements that the component knows. These are its own parts, including the parts that a consumer passes as `children`: a root sets the spacing between its `Item` parts. Where `children` can be any content, the component does not know what is inside and sets none: in a `Title` part, the consumer spaces the text and the elements next to it.

## Old browsers

`.browserslistrc` lists the oldest supported browsers. Stylelint warns about most CSS features that they do not have, not all: check a feature that is new to the kit on caniuse.com.

- The build adds nesting, prefixes, `:is()`, `gap` in a grid and the `place-*` shorthands.
- The allowed exceptions are `:focus-visible`, `gap` in a flex container and `flex-direction`.
- Put a class on the element instead of using `:where()`: such a browser drops the whole rule.
