# `CheckboxesDropdown` Component Usage Documentation

A compound component for selecting several options of a list. The closed dropdown shows the selection, with texts the consumer passes, and a checkbox that selects every option or clears the selection. The open panel covers the border and holds an optional search field, a select all row and options with checkboxes. Each click changes the selection at once, and the panel stays open.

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
- `CheckboxesDropdown.Button` — the border of the closed dropdown
- `CheckboxesDropdown.CheckboxSelectAll` — the checkbox of the whole selection: in `Button` it selects every option or clears the selection, in `SelectAllItem` it only shows the state of the row
- `CheckboxesDropdown.Value` — the native button that opens and closes the panel, with the text of the selection; its click area covers the whole border
- `CheckboxesDropdown.Arrow` — the arrow; a spinner while `isLoading`
- `CheckboxesDropdown.List` — the panel
- `CheckboxesDropdown.Search`, `SearchIcon`, `SearchInput`, `SearchClear` — the search field, the same as in `Select`
- `CheckboxesDropdown.Options` — the scrollable rows
- `CheckboxesDropdown.SelectAllItem` — the first row that selects every option or clears the selection; `CheckboxSelectAll` and `SelectAllOption` go inside it
- `CheckboxesDropdown.Item` — an option; `CheckboxesDropdown.Checkbox`, `Icon` and `Option` go inside it
- `CheckboxesDropdown.Loading`, `Empty`, `LoadingMore` — the states of the panel, the same as in `Select`

## Installation

```typescript
import {
  CheckboxesDropdown,
  CheckboxesDropdownPrimaryTheme,
} from '@kommo-crm/crm-react-ui-kit/CheckboxesDropdown';
import { CheckboxLightTheme } from '@kommo-crm/crm-react-ui-kit/Checkbox';
import { Text, TextErrorTheme } from '@kommo-crm/crm-react-ui-kit/Text';
import { type SelectItem } from '@kommo-crm/crm-react-ui-kit/Select';
```

## Basic Usage

```tsx
const [value, setValue] = useState<SelectItem[]>([]);

<CheckboxesDropdown
  theme={CheckboxesDropdownPrimaryTheme}
  value={value}
  onChange={setValue}
  isInvalid={Boolean(error)}
>
  <CheckboxesDropdown.Button>
    <CheckboxesDropdown.CheckboxSelectAll
      theme={CheckboxLightTheme}
      aria-label="Select all"
    />
    <CheckboxesDropdown.Value
      id="cities"
      aria-describedby={error ? 'cities-error' : undefined}
      labels={{
        none: 'None selected',
        all: 'All',
        more: (count) => `+${count} options`,
      }}
    />
    <CheckboxesDropdown.Arrow />
  </CheckboxesDropdown.Button>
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
      <CheckboxesDropdown.SelectAllItem>
        <CheckboxesDropdown.CheckboxSelectAll theme={CheckboxLightTheme} />
        <CheckboxesDropdown.SelectAllOption
          labels={{ selectAll: 'Select all', selectNone: 'Select none' }}
        />
      </CheckboxesDropdown.SelectAllItem>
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
{
  error && (
    <Text id="cities-error" theme={TextErrorTheme} size="s">
      {error}
    </Text>
  );
}
```

The kit has no texts of its own: the consumer passes every text, the names of the checkboxes included. The dropdown decides which text to show: `none`, `all`, or the selected options in a column up to `maxVisibleValues` and then `more(count)`. For an error it only colours the border: the text of the error is the consumer's, linked by `aria-describedby` on `Value`.

## Component API

### `CheckboxesDropdown`

| Prop            | Type                            | Default | Description                                                      |
| --------------- | ------------------------------- | ------- | ---------------------------------------------------------------- |
| `theme`         | `CheckboxesDropdownThemeType`   | —       | Theme of the dropdown and its parts                              |
| `value`         | `SelectItem[]`                  | —       | Selected options in the order of selection (controlled)          |
| `defaultValue`  | `SelectItem[]`                  | `[]`    | Initially selected options (uncontrolled)                        |
| `onChange`      | `(value: SelectItem[]) => void` | —       | Called with the new selection after each change                  |
| `isOpen`        | `boolean`                       | —       | Whether the panel is open (controlled)                           |
| `isDefaultOpen` | `boolean`                       | `false` | Whether the panel is open at first (uncontrolled)                |
| `onOpenChange`  | `(isOpen: boolean) => void`     | —       | Called when the panel asks to open or to close                   |
| `isInvalid`     | `boolean`                       | `false` | Error colour of the border; the error text is the consumer's     |
| `isDisabled`    | `boolean`                       | `false` | Blocks opening and changing the value                            |
| `isLoading`     | `boolean`                       | `false` | Spinner in place of the arrow; blocks the checkbox of the border |

### Parts

| Part                            | Element        | Props                                                                                                         |
| ------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------- |
| `Button`                        | `div`          | `children`                                                                                                    |
| `CheckboxSelectAll`, `Checkbox` | kit `Checkbox` | `theme` and the props of `Checkbox` without its state; `className` goes to the wrapper, the rest to the input |
| `Value`                         | `button`       | `labels: { none, all, more: (count) => ReactNode }`, `maxVisibleValues` (`5`), attributes of `button`         |
| `Arrow`                         | `span`         | `children` — own icon                                                                                         |
| `List`                          | panel `div`    | `children`, `container`, `className`; no `ref`                                                                |
| `Search`                        | `div`          | `value`, `onChange`, `onSearch`, `filter` (required with `onSearch`), `searchDelay` — as in `Select.Search`   |
| `Options`                       | `ul`           | `children`, `onLoadMore`                                                                                      |
| `SelectAllItem`                 | `li`           | `children`                                                                                                    |
| `SelectAllOption`               | `span`         | `labels: { selectAll, selectNone }`, the props of `Option`                                                    |
| `Item`                          | `li`           | `item`, `children`                                                                                            |
| `Icon`, `Option`                | `span`         | `children`; `Option` takes `title`                                                                            |
| `Loading`                       | `div`          | `isLoading` (required), `children` — as in `Select.Loading`                                                   |
| `Empty`, `LoadingMore`          | `div`          | as in `Select`, without `theme`                                                                               |

## Selection

- The selection is none, some or all: all when every passed option of a complete list is selected. The list is complete when `Options` has no `onLoadMore` and `Search` does not pass `filter={null}`; otherwise more options may exist outside it, so `Value` lists the selected options and the checkbox shows a dash.
- The root reads the options from the tree without mounting the panel: the direct children with `item` of `Options`, which is a direct child of `List`, which is a direct child of the root. Options inside a fragment or a wrapper are not found, so the checkbox of the border and the select all row do not see them.
- The select all row and the checkbox of the border select every passed option when none is selected and clear the whole value otherwise, values that are not among the options included. Without options they do nothing.
- A selected value that is not among the options, e.g. one on a page that is not loaded yet, stays selected and is shown by its `option`.
- The select all row is hidden while a query is applied and when there are no options.

## Controlled and Uncontrolled Modes

The dropdown is controlled when `value` is passed and the open state when `isOpen` is passed, even if the value is `undefined`. `onChange` and `onOpenChange` are called in both modes.

## Theming

One theme on the root, `CheckboxesDropdownPrimaryTheme`. The panel rendered into a `container` gets the class of the theme too. The checkboxes take a theme of the kit `Checkbox`; the search field and the state rows use the themes of `Select`.

| Variable `--crm-ui-kit-checkboxes-dropdown-…`       | Applies to                           |
| --------------------------------------------------- | ------------------------------------ |
| `button-*`, `invalid-button-*`, `disabled-button-*` | `Button`                             |
| `value-*`                                           | `Value`, its rows and its focus line |
| `arrow-*`, `loading-arrow-color`                    | `Arrow`                              |
| `list-*`                                            | `List`                               |
| `item-*`                                            | `Item`, the text of `Option`         |
| `icon-*`                                            | `Icon`                               |
| `select-all-item-color`                             | `SelectAllItem`                      |

## Keyboard Navigation

| Key                           | Where                  | Action                                                                       |
| ----------------------------- | ---------------------- | ---------------------------------------------------------------------------- |
| `Tab`                         | border                 | the checkbox, then the value                                                 |
| `Space`                       | checkbox of the border | selects every option or clears the selection                                 |
| `Enter`, `Space`, `ArrowDown` | value                  | opens the panel                                                              |
| `ArrowUp`, `ArrowDown`        | panel                  | moves the highlight over the select all row and the options                  |
| `Enter`                       | panel                  | toggles the highlighted row, the panel stays open                            |
| `Escape`                      | panel                  | closes the panel, the focus returns to the value                             |
| `Tab`                         | panel                  | moves over the fields inside the options; past the last one the panel closes |

The keys inside a field of an option stay with the field.

## Accessibility

- The checkbox of the border is a native checkbox with `indeterminate` for a partial selection; name it with `aria-label`.
- `Value` is the native button with `aria-haspopup="listbox"` and `aria-expanded`; link the error text of the consumer to it with `aria-describedby`.
- The options are a `listbox` with `aria-multiselectable`; the options have `aria-selected`, the select all row has `aria-checked`. The checkboxes of the rows are hidden from a screen reader. With a search field the field holds the focus and points to the highlighted row; without it the listbox does. A listbox without a search field needs a name: pass `aria-label` to `Options`.
- An outer label: wrap the dropdown in the kit `Label` with `htmlFor` set to the `id` of `Value`. Without `htmlFor` a click on the text of the label toggles the checkbox of the border, the first field inside the label.

## Notes

- The panel is the panel of `Select` with search. Its parts come from `Select`, so the search, the filter, the loading rows and `onLoadMore` work the same way.
- A click on an option of own content toggles it, except a click on a field, a button or a link inside. The dropdown does not know the content: it does not select the option on typing into its field.
- `Item` grows to fit own content, and the checkbox stays in the middle of the row.
- The `value` of an option is its key: two options with one `value` are one option for the selection.
- While `isLoading` the checkbox of the border keeps its look and ignores clicks (`aria-disabled`); `isDisabled` greys it out. A list opened before `isDisabled` still closes.
- `isLoading` of the root and `isLoading` of `CheckboxesDropdown.Loading` are two different flags. The root one is the spinner in place of the arrow and blocks the checkbox of the border: pass it while the dropdown has no options to show. The one of `Loading` is the row in place of the options: keep the part in the panel and pass `true` while a request of the search runs. With `filter={null}` the part also shows itself from the first letter, while the query waits for `searchDelay`; the arrow and the checkbox of the border do not change then.
