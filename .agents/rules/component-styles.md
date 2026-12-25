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
- `.browserslistrc` lists the oldest supported browsers. New styles use only the features that all of them have or that the build adds for them: nesting, prefixes, `:is()`, `gap` in a grid and the `place-*` shorthands. `:where()` is not one of these: such a browser drops the whole rule. The build does not convert the values in `.themes.ts`: write `rgba(0, 0, 0, 0.1)` there, not `rgb(0 0 0 / 10%)`. Stylelint warns about the known others and about `:is()`, which it does not tell from `:where()`. It does not know every feature, so check a new one on caniuse.com. Older components keep their warnings until they are fixed. The only exceptions are `:focus-visible`, `gap` in a flex container and the `-reverse` values of `flex-direction`.
- A component sets the spacing only between elements that it knows. These are its own parts, including the parts that a consumer passes as `children`: a root sets the spacing between its `Item` parts. When `children` can be any content, the component does not know what is inside and sets no spacing there: in a `Title` part, the consumer spaces the text and the elements next to it.
- A theme variable is named `--crm-ui-kit-<component>-<part>-<state>-<property>`. The part and the state are optional. For a `Card` with a `Title`: `card-padding`, `card-title-color`, `card-hover-border-color`.
  - The part is a part of the component, not the content a consumer may put there: `card-title-spacing`, not `card-title-badge-spacing`.
  - The state has the name of its prop or pseudo-class and follows the element that has it. `card-disabled-title-color` is the title of a disabled card, `card-title-hover-color` is a title under the pointer.
  - The name says where the value applies, so it stays true when a theme replaces the value: `card-title-color`, not `card-gray-color`. When the value depends on what is around the element, the state is `on-<surroundings>`: `card-on-dark-color` is for a dark background.
  - The property is the full name of the CSS property: `background-color`, not `background`, and `padding-left`, not `padding-x`. Four short names are allowed: `size` for an equal width and height, `spacing` for the distance between parts, `offset` for a shift from an edge, and `font` for the font family.
  - A released variable keeps its name, even when it breaks this rule: consumers set it in their themes. While a component is not released, check the names again when its contract changes.
