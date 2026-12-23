# `CheckboxesDropdown` Component Usage Documentation

A compound component for selecting several options of a list. The closed dropdown shows the selection and a checkbox that selects every option or clears the selection. The open panel covers the control and holds an optional search field, a select all row and options with checkboxes. Each click changes the selection at once, and the panel stays open.

## Table of Contents

- [Overview](#overview)
- [Installation](#installation)
- [Basic Usage](#basic-usage)
- [Component API](#component-api)
- [Selection](#selection)
- [Controlled and Uncontrolled Modes](#controlled-and-uncontrolled-modes)
- [Theming](#theming)
- [Keyboard Navigation](#keyboard-navigation)
- [Accessibility](#accessibility)
- [Notes](#notes)

## Overview

- `CheckboxesDropdown` — the root: stores the selection and the open state, applies the theme
- `CheckboxesDropdown.Control` — the border of the closed dropdown
- `CheckboxesDropdown.CheckboxSelectAll` — the checkbox of the whole selection: in `Control` it selects every option or clears the selection, in `SelectAll` it only shows the state of the row
- `CheckboxesDropdown.Button` — opens and closes the panel
- `CheckboxesDropdown.Value` — the text of the selection, rendered by a function, with an optional `label` before it
- `CheckboxesDropdown.ValueList` — the selected options in a column and the text about the rest
- `CheckboxesDropdown.Arrow` — the arrow; a spinner while `isLoading`
- `CheckboxesDropdown.ErrorMessage` — the error text under the control
- `CheckboxesDropdown.List` — the panel
- `CheckboxesDropdown.Search`, `SearchIcon`, `SearchInput`, `SearchClear` — the search field, the same as in `Select`
- `CheckboxesDropdown.Options` — the scrollable rows
- `CheckboxesDropdown.SelectAll` — the first row that selects every option or clears the selection
- `CheckboxesDropdown.Item` — an option; `CheckboxesDropdown.Checkbox`, `Icon` and `Option` go inside it
- `CheckboxesDropdown.Loading`, `Empty`, `LoadingMore` — the states of the panel, the same as in `Select`

## Installation

```typescript
import {
  CheckboxesDropdown,
  CheckboxesDropdownPrimaryTheme,
} from '@kommo-crm/crm-react-ui-kit/CheckboxesDropdown';
import { CheckboxLightTheme } from '@kommo-crm/crm-react-ui-kit/Checkbox';
import { type SelectItem } from '@kommo-crm/crm-react-ui-kit/Select';
```

## Basic Usage

```tsx
const [value, setValue] = useState<SelectItem[]>([]);

<CheckboxesDropdown
  theme={CheckboxesDropdownPrimaryTheme}
  value={value}
  onChange={setValue}
>
  <CheckboxesDropdown.Control>
    <CheckboxesDropdown.CheckboxSelectAll
      theme={CheckboxLightTheme}
      aria-label="Select all"
    />
    <CheckboxesDropdown.Button>
      <CheckboxesDropdown.Value label="Cities:">
        {({ selection }) =>
          selection === 'none' ? (
            'None selected'
          ) : selection === 'all' ? (
            'All'
          ) : (
            <CheckboxesDropdown.ValueList
              getMoreLabel={(count) => `+${count} options`}
            />
          )
        }
      </CheckboxesDropdown.Value>
      <CheckboxesDropdown.Arrow />
    </CheckboxesDropdown.Button>
  </CheckboxesDropdown.Control>
  {error && (
    <CheckboxesDropdown.ErrorMessage>{error}</CheckboxesDropdown.ErrorMessage>
  )}
  <CheckboxesDropdown.List>
    <CheckboxesDropdown.Search>
      <CheckboxesDropdown.SearchIcon />
      <CheckboxesDropdown.SearchInput
        aria-label="Search"
        placeholder="Search"
      />
      <CheckboxesDropdown.SearchClear />
    </CheckboxesDropdown.Search>
    <CheckboxesDropdown.Options>
      <CheckboxesDropdown.SelectAll>
        {({ selection }) => (
          <>
            <CheckboxesDropdown.CheckboxSelectAll theme={CheckboxLightTheme} />
            <CheckboxesDropdown.Option>
              {selection === 'none' ? 'Select all' : 'Select none'}
            </CheckboxesDropdown.Option>
          </>
        )}
      </CheckboxesDropdown.SelectAll>
      {cities.map((item) => (
        <CheckboxesDropdown.Item key={item.value} item={item}>
          <CheckboxesDropdown.Checkbox theme={CheckboxLightTheme} />
          <CheckboxesDropdown.Option>{item.option}</CheckboxesDropdown.Option>
        </CheckboxesDropdown.Item>
      ))}
    </CheckboxesDropdown.Options>
    <CheckboxesDropdown.Empty>No options found</CheckboxesDropdown.Empty>
  </CheckboxesDropdown.List>
</CheckboxesDropdown>;
```

The kit has no texts of its own: the consumer passes every text, the names of the checkboxes included.

## Component API

### `CheckboxesDropdown`

| Prop            | Type                            | Default | Description                                                       |
| --------------- | ------------------------------- | ------- | ----------------------------------------------------------------- |
| `theme`         | `CheckboxesDropdownThemeType`   | —       | Theme of the dropdown and its parts                               |
| `value`         | `SelectItem[]`                  | —       | Selected options in the order of selection (controlled)           |
| `defaultValue`  | `SelectItem[]`                  | `[]`    | Initially selected options (uncontrolled)                         |
| `onChange`      | `(value: SelectItem[]) => void` | —       | Called with the new selection after each change                   |
| `isOpen`        | `boolean`                       | —       | Whether the panel is open (controlled)                            |
| `isDefaultOpen` | `boolean`                       | `false` | Whether the panel is open at first (uncontrolled)                 |
| `onOpenChange`  | `(isOpen: boolean) => void`     | —       | Called when the panel asks to open or to close                    |
| `isInvalid`     | `boolean`                       | `false` | Error colour of the border                                        |
| `isDisabled`    | `boolean`                       | `false` | Blocks opening and changing the value                             |
| `isLoading`     | `boolean`                       | `false` | Spinner in place of the arrow; blocks the checkbox of the control |

### Parts

| Part                              | Element        | Props                                                                                                         |
| --------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------- |
| `Control`                         | `div`          | `children`                                                                                                    |
| `CheckboxSelectAll`, `Checkbox`   | kit `Checkbox` | `theme` and the props of `Checkbox` without its state; `className` goes to the wrapper, the rest to the input |
| `Button`                          | `button`       | `children`, attributes of `button`                                                                            |
| `Value`                           | `span`         | `label`, `children: ({ selection, value }) => ReactNode`                                                      |
| `ValueList`                       | `span`         | `maxVisibleValues` (`5`), `getMoreLabel: (count) => ReactNode`                                                |
| `Arrow`                           | `span`         | `children` — own icon                                                                                         |
| `ErrorMessage`                    | `div`          | `children`                                                                                                    |
| `List`                            | panel `div`    | `children`, `container`, `className`; no `ref`                                                                |
| `Search`                          | `div`          | `value`, `onChange`, `onSearch`, `filter` — as in `Select.Search`                                             |
| `Options`                         | `ul`           | `children`, `onLoadMore`                                                                                      |
| `SelectAll`                       | `li`           | `children: ({ selection }) => ReactNode`                                                                      |
| `Item`                            | `li`           | `item`, `children`                                                                                            |
| `Icon`, `Option`                  | `span`         | `children`; `Option` takes `title`                                                                            |
| `Loading`, `Empty`, `LoadingMore` | `div`          | as in `Select`, without `theme`                                                                               |

## Selection

- `selection` is `'none'`, `'some'` or `'all'`: all when every passed option is selected.
- The root reads the options from the tree without mounting the panel: the direct children with `item` of `Options`, which is a direct child of `List`, which is a direct child of the root. Options inside a fragment or a wrapper are not found, so the checkbox of the control and the select all row do not see them.
- The select all row and the checkbox of the control select every passed option when none is selected and clear the whole value otherwise, values that are not among the options included. Without options they do nothing.
- A selected value that is not among the options, e.g. one on a page that is not loaded yet, stays selected and is shown by its `option`.
- After a new portion of options the state `all` becomes `some`.
- The select all row is hidden while a query is applied and when there are no options.

## Controlled and Uncontrolled Modes

The dropdown is controlled when `value` is passed and the open state when `isOpen` is passed, even if the value is `undefined`. `onChange` and `onOpenChange` are called in both modes.

## Theming

One theme on the root, `CheckboxesDropdownPrimaryTheme`. The panel rendered into a `container` gets the class of the theme too. The checkboxes take a theme of the kit `Checkbox`; the search field and the state rows use the themes of `Select`.

| Variable `--crm-ui-kit-checkboxes-dropdown-…` | Applies to                                 |
| --------------------------------------------- | ------------------------------------------ |
| `control-*`                                   | `Control`, the focus line of `Button`      |
| `value-*`                                     | `Value`, `ValueList`, the text of the rows |
| `arrow-*`, `spinner-color`                    | `Arrow`                                    |
| `error-*`                                     | `ErrorMessage`                             |
| `list-*`                                      | `List`                                     |
| `option-*`                                    | `Item`, `Icon`, `Option`                   |
| `select-all-color`                            | `SelectAll`                                |

## Keyboard Navigation

| Key                           | Where                   | Action                                                                       |
| ----------------------------- | ----------------------- | ---------------------------------------------------------------------------- |
| `Tab`                         | control                 | the checkbox, then the button                                                |
| `Space`                       | checkbox of the control | selects every option or clears the selection                                 |
| `Enter`, `Space`, `ArrowDown` | button                  | opens the panel                                                              |
| `ArrowUp`, `ArrowDown`        | panel                   | moves the highlight over the select all row and the options                  |
| `Enter`                       | panel                   | toggles the highlighted row, the panel stays open                            |
| `Escape`                      | panel                   | closes the panel, the focus returns to the button                            |
| `Tab`                         | panel                   | moves over the fields inside the options; past the last one the panel closes |

The keys inside a field of an option stay with the field.

## Accessibility

- The checkbox of the control is a native checkbox with `indeterminate` for a partial selection; name it with `aria-label`.
- The button has `aria-haspopup="listbox"`, `aria-expanded` and `aria-describedby` that points to the mounted `ErrorMessage`.
- The options are a `listbox` with `aria-multiselectable`; the options have `aria-selected`, the select all row has `aria-checked`. The checkboxes of the rows are hidden from a screen reader. With a search field the field holds the focus and points to the highlighted row; without it the listbox does. A listbox without a search field needs a name: pass `aria-label` to `Options`.
- An outer label: wrap the dropdown in the kit `Label` with `htmlFor` set to the `id` of `Button`. Without `htmlFor` a click on the text of the label toggles the checkbox of the control, the first field inside the label.

## Notes

- The panel is the panel of `Select` with search. Its parts come from `Select`, so the search, the filter, the loading rows and `onLoadMore` work the same way.
- A click on an option of own content toggles it, except a click on a field, a button or a link inside. The dropdown does not know the content: it does not select the option on typing into its field.
- `Item` grows to fit own content, and the checkbox stays in the middle of the row.
- The `value` of an option is its key: two options with one `value` are one option for the selection.
- The dropdown has one `ErrorMessage`: the button points to the last mounted one.
- While `isLoading` the checkbox of the control keeps its look and ignores clicks (`aria-disabled`); `isDisabled` greys it out. A list opened before `isDisabled` still closes.
