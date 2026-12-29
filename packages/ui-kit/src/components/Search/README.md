# `Search` Component Usage Documentation

An internal compound component for a search field: a magnifier, a text input and a clear button. `Search` stores the query and shows the clear button while the query is not empty.

`Search` is not exported from the package. A component of the kit that needs a search field renders it and exposes it through its own parts and themes, as `Select` exposes the internal `SelectButton` as `Select.Button` and `DropdownListTheme` as `SelectListTheme`. For the same reason `Search` has no stories and no e2e snapshots of its own: the stories and snapshots of the component that renders it cover the field.

## Table of Contents

- [Overview](#overview)
- [Basic Usage](#basic-usage)
- [Component API](#component-api)
- [Controlled and Uncontrolled Modes](#controlled-and-uncontrolled-modes)
- [Theming](#theming)
- [Keyboard Navigation](#keyboard-navigation)
- [Accessibility](#accessibility)
- [Notes](#notes)

## Overview

`Search` consists of four parts:

- `Search` — the root that stores the query
- `Search.Icon` — the magnifier on the start side
- `Search.Input` — the native text input of the query
- `Search.Clear` — the button on the end side that clears the query

`Search.Icon` and `Search.Clear` render the kit icons. Pass `children` to show your own icon instead.

## Basic Usage

```tsx
import { useState } from 'react';
import {
  Search,
  SearchClearTheme,
  SearchIconTheme,
  SearchInputTheme,
  SearchPrimaryTheme,
} from '@ui-kit/components/Search';

function ContactsSearch() {
  const [query, setQuery] = useState('');

  return (
    <Search theme={SearchPrimaryTheme} value={query} onChange={setQuery}>
      <Search.Icon theme={SearchIconTheme} />
      <Search.Input
        theme={SearchInputTheme}
        placeholder="Search"
        aria-label="Search contacts"
      />
      <Search.Clear theme={SearchClearTheme} />
    </Search>
  );
}
```

## Component API

### [Search](./Search.tsx)

The root component. All other parts must be its descendants. Renders a `div`: `className`, `ref` and the other attributes go to it.

| Prop             | Type                          | Default | Description                                                                                                                                                            |
| ---------------- | ----------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `theme`          | `SearchThemeType`             | —       | **Required.** Object with CSS theme properties                                                                                                                         |
| `value`          | `string`                      | —       | The query in controlled mode                                                                                                                                           |
| `defaultValue`   | `string`                      | `''`    | The query on the first render in uncontrolled mode                                                                                                                     |
| `onChange`       | `(value: string) => void`     | —       | Called when the query changes: on typing and on the clear button                                                                                                       |
| `children`       | `ReactNode`                   | —       | **Required.** `Search.Icon`, `Search.Input`, `Search.Clear`                                                                                                            |
| `inputRef`       | `RefObject<HTMLInputElement>` | —       | Gets the native input of `Search.Input`, for the component that renders the field and moves the focus into it                                                          |
| `inputAriaProps` | `SearchInputAriaProps`        | —       | Role and ARIA attributes of the native input set by the component that renders the field, e.g. those of a combobox. They replace the same attributes of `Search.Input` |

`onChange` receives the query directly as a string, not an event object.

### [Search.Icon](./components/Icon/Icon.tsx)

The magnifier. Takes the required `theme` of the type `SearchIconThemeType`. Renders a `span` with `aria-hidden`: `className`, `ref` and the other attributes go to it. `children` replace the kit magnifier.

### [Search.Input](./components/Input/SearchInput.tsx)

The query field. Takes the required `theme` of the type `SearchInputThemeType`. Renders a native `input` of type `text`: `className`, `ref` and the other attributes go to it, such as `placeholder`, `aria-label`, `name` or `onKeyDown`. The value comes from the root, so the part takes no `value`, `defaultValue`, `onChange` or `type`. `autoComplete` is `"off"` unless you set it.

### [Search.Clear](./components/Clear/Clear.tsx)

The clear button, rendered while the query is not empty. Takes the required `theme` of the type `SearchClearThemeType`. Renders a `button` of type `button`: `className`, `ref` and the other attributes go to it. A click clears the query, calls `onChange('')` and keeps the focus in the input. Your `onClick` and `onMouseDown` run before the internal ones: `preventDefault` in your `onClick` keeps the query. `children` replace the kit cross.

## Controlled and Uncontrolled Modes

In **controlled** mode the parent stores the query: pass `value` and update it in `onChange`.

```tsx
const [query, setQuery] = useState('');

<Search theme={SearchPrimaryTheme} value={query} onChange={setQuery}>
  {/* ... */}
</Search>;
```

In **uncontrolled** mode `Search` stores the query itself: pass `defaultValue` or nothing. `onChange` is optional and only reports the change.

```tsx
<Search theme={SearchPrimaryTheme} defaultValue="Euro">
  {/* ... */}
</Search>
```

The mode is fixed on mount: a field mounted with a `value` other than `undefined` stays controlled.

## Theming

The root and each part take their own required `theme`, an object with CSS custom properties. A part puts the class of its theme on its own element and reads only the properties of this theme.

```tsx
import {
  Search,
  SearchPrimaryTheme,
  type SearchThemeType,
} from '@ui-kit/components/Search';

const BorderlessSearchTheme: SearchThemeType = {
  ...SearchPrimaryTheme,
  '--crm-ui-kit-search-border-width': '0',
};

<Search theme={BorderlessSearchTheme}>{/* ... */}</Search>;
```

A theme object must be a stable reference (a module-level constant or a `useMemo` result) — a new object on every render creates a new generated class each time.

### Tokens

The top corners of the field have no token: the component that renders the field rounds them after its own panel.

`SearchPrimaryTheme`, the root:

| Token                                  | Default                                        | Applies to                          |
| -------------------------------------- | ---------------------------------------------- | ----------------------------------- |
| `--crm-ui-kit-search-height`           | `36px`                                         | Field, without the line under it    |
| `--crm-ui-kit-search-padding`          | `8px`                                          | Field                               |
| `--crm-ui-kit-search-spacing`          | `8px`                                          | Between `Icon`, `Input` and `Clear` |
| `--crm-ui-kit-search-background-color` | `var(--crm-ui-kit-palette-background-primary)` | Field                               |
| `--crm-ui-kit-search-border-color`     | `var(--crm-ui-kit-palette-border-default)`     | Line under the field                |
| `--crm-ui-kit-search-border-width`     | `0 0 1px`                                      | Line under the field                |

`SearchIconTheme`, `Search.Icon`:

| Token                            | Default                                          | Applies to       |
| -------------------------------- | ------------------------------------------------ | ---------------- |
| `--crm-ui-kit-search-icon-size`  | `20px`                                           | Width and height |
| `--crm-ui-kit-search-icon-color` | `var(--crm-ui-kit-palette-text-secondary-light)` | Icon             |

`SearchInputTheme`, `Search.Input`:

| Token                                         | Default                                          | Applies to                 |
| --------------------------------------------- | ------------------------------------------------ | -------------------------- |
| `--crm-ui-kit-search-input-color`             | `var(--crm-ui-kit-palette-text-primary)`         | Query text and caret       |
| `--crm-ui-kit-search-input-placeholder-color` | `var(--crm-ui-kit-palette-text-secondary-light)` | Placeholder                |
| `--crm-ui-kit-search-input-font`              | `PT Sans`                                        | Query text and placeholder |
| `--crm-ui-kit-search-input-font-size`         | `var(--crm-ui-kit-base-font-size)`               | Query text and placeholder |
| `--crm-ui-kit-search-input-line-height`       | `20px`                                           | Query text and placeholder |
| `--crm-ui-kit-search-input-font-weight`       | `400`                                            | Query text and placeholder |

`SearchClearTheme`, `Search.Clear`:

| Token                             | Default                                | Applies to       |
| --------------------------------- | -------------------------------------- | ---------------- |
| `--crm-ui-kit-search-clear-size`  | `20px`                                 | Width and height |
| `--crm-ui-kit-search-clear-color` | `var(--crm-ui-kit-color-curious-blue)` | Icon             |

## Keyboard Navigation

- **Tab**: Moves focus to the input; the clear button is skipped
- Other keys work as in a native text input: to clear the query from the keyboard, delete it in the input

## Accessibility

- The input has no name of its own: pass `aria-label`, a placeholder is not a name
- The magnifier and the clear button are hidden from screen readers with `aria-hidden`
- The clear button is out of the tab order (`tabIndex={-1}`), so it needs no translated label

## Why Parts

- `Input` of the kit has `before` and `after`, but they are slots without behaviour: every consumer would build the clear button again — show it while the query is not empty, clear the query, keep the focus in the input. The kit icons are not exported, so the consumer would also have no magnifier and no cross. `Search.Icon` and `Search.Clear` bring the icons and the behaviour.
- `Search.Input` is a native `input`, not `Input` of the kit: the field has no border, invalid or disabled state, and the theme of `Input` would have to be overridden key by key.
- The clear button is out of the tab order: an extra Tab stop would stand between the input and the next control, and the query is cleared from the keyboard in the input itself.

## Notes

- The line under the field is a bottom border outside the 36 px of the field
- A long query scrolls inside the input and does not go under the clear button
- `Search.Input` and `Search.Clear` throw an error when they are rendered outside `Search`
