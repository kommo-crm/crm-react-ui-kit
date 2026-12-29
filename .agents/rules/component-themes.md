---
paths:
  - 'packages/ui-kit/src/components/**/*.css'
  - 'packages/ui-kit/src/components/**/*.theme.ts'
  - 'packages/ui-kit/src/components/**/*.themes.ts'
  - 'packages/ui-kit/src/stylesheets/theme.css'
---

# Component themes

## Where the theme goes

A compound component takes one `theme`, on the root, and its parts read the variables from there. A part in a portal is outside the root, so it gets the theme class from the context. A new part of a component whose parts already have their own `theme` follows that component.

## Values

- Read a themed value, sizes included, from a `--crm-ui-kit-<component>-*` variable of the component theme, not from a palette variable. Structural values such as `100%`, `0` and `auto` stay in the CSS module.
- Declare a color that differs between the default and the alternative appearance in both blocks of `theme.css`. A color declared only in `:root` is shared by both on purpose.
- Choose a palette variable by the role of the element, not by a matching color. When several variables have the measured value, compare them in the alternative appearance too.
- Set the `z-index` of a popup with a theme variable, `--crm-ui-kit-<component>-<part>-z-index`, `1000` by default: the consumer has to be able to raise it over a layer of the application.
- Write values that the browsers in `.browserslistrc` support, such as `rgba(0, 0, 0, 0.1)` instead of `rgb(0 0 0 / 10%)`: neither the build nor Stylelint processes the values in a theme file.

## Names of variables

A theme variable is named `--crm-ui-kit-<component>-<part>-<state>-<property>`. The part and the state are optional. For a `Card` with a `Title`:

| Name after `--crm-ui-kit-`            | What it sets                                                                 |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| `card-padding`                        | The card                                                                     |
| `card-title-color`                    | The title                                                                    |
| `card-hover-border-color`             | The card under the pointer                                                   |
| `card-title-hover-color`              | The title under the pointer                                                  |
| `card-disabled-title-color`           | The title of a disabled card                                                 |
| `card-dark-color`, `card-light-color` | The dark and the light text: the card picks one by the background brightness |

- **Part**: a part of the component, not the content a consumer may put there. `card-title-spacing`, not `card-title-badge-spacing`.
- **State**: the name of its prop or pseudo-class, right after the element that has the state.
- **Variant**: when the component itself picks one of several values, the name of the variant takes the place of the state.
- **Property**: the full name of the CSS property. `background-color`, not `background`, and `padding-left`, not `padding-x`. Four short names are allowed: `size` for an equal width and height, `spacing` for the distance between parts, `offset` for a shift from an edge, and `font` for the font family.

While a component is not released, check the names again when its contract changes.
