---
paths:
  - 'packages/ui-kit/src/components/**/*.css'
  - 'packages/ui-kit/src/components/**/*.theme.ts'
  - 'packages/ui-kit/src/components/**/*.themes.ts'
  - 'packages/ui-kit/src/stylesheets/theme.css'
---

# Component styles and themes

- A themed value reads a `--crm-ui-kit-<component>-*` variable of the component theme, not a palette variable. Sizes are themed too; structural values such as `100%`, `0` and `auto` stay in the CSS module.
- A color that differs between the default and the alternative appearance is declared in both blocks of `theme.css`. A color declared only in `:root` is shared by both on purpose.
- A palette variable is chosen by the role of the element, not by a matching color. When several variables have the measured value, compare them in the alternative appearance too.
- A color from data goes into its own property such as `border-color`, not into the `border` shorthand: an invalid color drops the whole declaration, and the border disappears.
- A consumer overrides any style with a single class: a component selector is one class plus, when needed, the state of the element. The state is a pseudo-class or an attribute, such as `:hover`, `[hidden]` or `[data-state='open']`, and the consumer repeats it on their class.
- The layout survives real content: a long word, several lines, a narrow parent, an empty slot. Flex children that hold text have `min-width: 0`.
- A component inside a parent with `overflow: auto` does not make the parent scroll.
- A slot such as an icon or a close button keeps its size and does not stretch a single-line component.
- Hover styles do not stick after a tap on a touch device.
- `.browserslistrc` lists the oldest supported browsers. Stylelint warns about most CSS features that they do not have, not all: check a feature that is new to the kit on caniuse.com.
  - The build adds nesting, prefixes, `:is()`, `gap` in a grid and the `place-*` shorthands.
  - The allowed exceptions are `:focus-visible`, `gap` in a flex container and `flex-direction`.
  - `:where()` makes such a browser drop the whole rule. Put a class on the element instead.
  - Neither the build nor Stylelint processes the values in a theme file: write `rgba(0, 0, 0, 0.1)` there, not `rgb(0 0 0 / 10%)`.
- A component sets the spacing only between elements that it knows. These are its own parts, including the parts that a consumer passes as `children`: a root sets the spacing between its `Item` parts. When `children` can be any content, the component does not know what is inside and sets no spacing there: in a `Title` part, the consumer spaces the text and the elements next to it.
- A theme variable is named `--crm-ui-kit-<component>-<part>-<state>-<property>`. The part and the state are optional. For a `Card` with a `Title`: `card-padding`, `card-title-color`, `card-hover-border-color`.
  - The part is a part of the component, not the content a consumer may put there: `card-title-spacing`, not `card-title-badge-spacing`.
  - The state has the name of its prop or pseudo-class and follows the element that has it. `card-disabled-title-color` is the title of a disabled card, `card-title-hover-color` is a title under the pointer.
  - When the component itself picks one of several values, the name of the variant takes the place of the state. `card-dark-color` and `card-light-color` are the dark and the light text: the component picks one by the brightness of the background.
  - The property is the full name of the CSS property: `background-color`, not `background`, and `padding-left`, not `padding-x`. Four short names are allowed: `size` for an equal width and height, `spacing` for the distance between parts, `offset` for a shift from an edge, and `font` for the font family.
  - While a component is not released, check the names again when its contract changes.
