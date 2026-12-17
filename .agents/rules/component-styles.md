---
paths:
  - "packages/ui-kit/src/components/**/*.css"
  - "packages/ui-kit/src/components/**/*.themes.ts"
  - "packages/ui-kit/src/stylesheets/theme.css"
---

# Component styles and themes

- Colours, sizes, radii, font weights and the z-index of an overlay come from `--crm-ui-kit-<component>-*` variables of the component theme. Structural values such as `100%`, `0`, `auto` and a `z-index` of `1` or `2` between the layers of one component stay in the CSS module.
- A colour that differs between the default and the alternative appearance is declared in both blocks of `theme.css`. A colour declared only in `:root` is shared by both on purpose.
- A consumer overrides any style with a single class: component selectors keep the specificity of one class and do without `!important`.
- The layout survives real content: a long word, several lines, a narrow parent, an empty slot. Flex children that hold text have `min-width: 0`.
- A slot such as an icon or a close button keeps its size and does not stretch a single-line component.
- Hover styles do not stick after a tap on a touch device.
