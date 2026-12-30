---
paths:
  - 'packages/ui-kit/src/components/**/*.css'
  - 'packages/ui-kit/src/components/**/*.theme.ts'
  - 'packages/ui-kit/src/components/**/*.themes.ts'
  - 'packages/ui-kit/src/stylesheets/theme.css'
---

# Component themes

## Where the theme goes

Every part of a compound component with a look of its own takes its own required `theme`, and so does the root. The samples are `Accordion`, `RadioGroup` and `Select`.

- **One part, one theme.** A part sets the theme class on its own element and reads only the variables of its own theme, not of the root or a neighbour. It then looks the same in a portal and outside it.
- **No look, no theme.** A root that renders no element, or a part without a themed value, has no `theme`.
- **Internal parts.** What the kit draws and the consumer does not render, such as a check mark, takes its variables from the theme of the part that draws it.
- **State of the root.** When a state of the root changes a part, the variable is in the theme of the part that changes: `card-title-disabled-color` is in `CardTitleTheme`.
- **Another kit component as a part.** The part takes the theme type of that component. When one theme fits the part, export it under the name of yours: `SelectListTheme` for `Select.List`. When the consumer picks among the themes of a public component, they import them from it: `InputLightTheme` for `Suggest.Input`.
- **Parts with the same look** still have a theme each: `SelectEmptyTheme` and `SelectErrorTheme`. The consumer can then change one part and leave the other.

The theme of the root is `<Component>PrimaryTheme`; released names such as `AccordionTheme` stay. The theme of a part is `<Component><Part>Theme`, with the type `<Component><Part>ThemeType`, in `components/<Part>/<Part>.themes.ts`. The package exports both.

`Tabs` and `ContextMenu` are released with one theme for all parts. They keep it, and their new parts read the variables from it.

## Values

- Read a themed value, sizes included, from a `--crm-ui-kit-<component>-*` variable of the component theme, not from a palette variable. Structural values such as `100%`, `0` and `auto` stay in the CSS module.
- Declare a color that differs between the default and the alternative appearance in both blocks of `theme.css`. A color declared only in `:root` is shared by both on purpose.
- Choose a palette variable by the role of the element, not by a matching color. When several variables have the measured value, compare them in the alternative appearance too.
- Give a distance the value that the design shows: `card-icon-spacing: 6px`. A negative value that corrects the `gap` of the parent means that the layout is wrong: when the distances between the parts differ, give each part its own margin.
- Build a popup on `Popup`: on opening it rises to the layer of its trigger, so nobody has to know the `z-index` of the window around. A popup without `Popup` takes the layer from `getRaisedZIndex`, as `Select.List` does. Its own `z-index` is a variable in the theme of the popup part, `--crm-ui-kit-<component>-<part>-z-index`, `1000` by default. It is for a layer of the application that the trigger does not lie in.
- Take the edges and the `z-index` of the overlay of a window from the variables of the page, through the keys of the theme: `'--crm-ui-kit-side-modal-dialog-z-index': 'var(--crm-ui-kit-modal-z-index, 1000)'`. The application sets `--crm-ui-kit-modal-inset-left`, `--crm-ui-kit-modal-inset-right` and `--crm-ui-kit-modal-z-index` once for all the windows.
- Write values that the browsers in `.browserslistrc` support, such as `rgba(0, 0, 0, 0.1)` instead of `rgb(0 0 0 / 10%)`: neither the build nor Stylelint processes the values in a theme file.

## Names of variables

A theme variable is named `--crm-ui-kit-<component>-<part>-<state>-<property>`. The part and the state are optional. For a `Card` with a `Title`:

| Name after `--crm-ui-kit-`            | What it sets                                                                 |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| `card-padding`                        | The card                                                                     |
| `card-title-color`                    | The title                                                                    |
| `card-title-check-mark-size`          | The check mark that the kit draws in the title                               |
| `card-hover-border-color`             | The card under the pointer                                                   |
| `card-title-hover-color`              | The title under the pointer                                                  |
| `card-title-disabled-color`           | The title of a disabled card                                                 |
| `card-dark-color`, `card-light-color` | The dark and the light text: the card picks one by the background brightness |

- **Part**: a part of the component, not the content a consumer may put there. `card-title-spacing`, not `card-title-badge-spacing`. A detail that the kit draws inside a part follows the name of the part: `card-title-check-mark-size`, not `card-check-mark-size`. The name then shows the theme that has the variable.
- **Similar parts**: each theme names its variables after its own part. `card-footer-color` in `CardFooterTheme`, not `card-header-color` with another value.
- **State**: the name of its prop or pseudo-class, after the part or the detail whose look changes, even when the state belongs to the root: `card-title-disabled-color`, not `card-disabled-title-color`.
- **Variant**: when the component itself picks one of several values, the name of the variant takes the place of the state.
- **Property**: the full name of the CSS property. `background-color`, not `background`, and `padding-left`, not `padding-x`. Four short names are allowed: `size` for an equal width and height, `spacing` for the distance between parts, `offset` for a shift from an edge, and `font` for the font family.

While a component is not released, check the names again when its contract changes.
