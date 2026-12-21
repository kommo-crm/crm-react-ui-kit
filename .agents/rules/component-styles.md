---
paths:
  - 'packages/ui-kit/src/components/**/*.css'
  - 'packages/ui-kit/src/components/**/*.themes.ts'
  - 'packages/ui-kit/src/stylesheets/theme.css'
---

# Component styles and themes

- A themed value reads a `--crm-ui-kit-<component>-*` variable of the component theme, not a palette variable. Sizes are themed too; structural values such as `100%`, `0` and `auto` stay in the CSS module.
- A colour that differs between the default and the alternative appearance is declared in both blocks of `theme.css`. A colour declared only in `:root` is shared by both on purpose.
- A palette variable is chosen by the role of the element, not by a matching colour. When several variables have the measured value, compare them in the alternative appearance too.
- A colour from data goes into its own property such as `border-color`, not into the `border` shorthand: an invalid colour drops the whole declaration, and the border disappears.
- A consumer overrides any style with a single class: component selectors keep the specificity of one class. The pseudo-class of a state, such as `:hover`, `:focus` or `:disabled`, is the only addition: the consumer overrides that style with the same pseudo-class on their class.
- The layout survives real content: a long word, several lines, a narrow parent, an empty slot. Flex children that hold text have `min-width: 0`.
- A component inside a parent with `overflow: auto` does not make the parent scroll.
- A slot such as an icon or a close button keeps its size and does not stretch a single-line component.
- Hover styles do not stick after a tap on a touch device.
