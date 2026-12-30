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

- `CheckboxesDropdown` — the root: stores the selection and the open state, holds the place of the panel
- `CheckboxesDropdown.Button` — the border of the closed dropdown
- `CheckboxesDropdown.CheckboxSelectAll` — the checkbox of the whole selection: in `Button` it selects every option or clears the selection, in `SelectAllItem` it only shows the state of the row
- `CheckboxesDropdown.Value` — the native button that opens and closes the panel, with the text of the selection; its click area covers the whole border
- `CheckboxesDropdown.Arrow` — the arrow; a spinner while `Button` has `isLoading`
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
  CheckboxesDropdownArrowTheme,
  CheckboxesDropdownButtonTheme,
  CheckboxesDropdownEmptyTheme,
  CheckboxesDropdownItemTheme,
  CheckboxesDropdownListTheme,
  CheckboxesDropdownSearchClearTheme,
  CheckboxesDropdownSearchIconTheme,
  CheckboxesDropdownSearchInputTheme,
  CheckboxesDropdownSearchTheme,
  CheckboxesDropdownSelectAllItemTheme,
  CheckboxesDropdownValueTheme,
} from '@kommo-crm/crm-react-ui-kit/CheckboxesDropdown';
import { CheckboxLightTheme } from '@kommo-crm/crm-react-ui-kit/Checkbox';
import { Text, TextErrorTheme } from '@kommo-crm/crm-react-ui-kit/Text';
import { type SelectItem } from '@kommo-crm/crm-react-ui-kit/Select';
```

## Basic Usage

```tsx
const [value, setValue] = useState<SelectItem[]>([]);

<CheckboxesDropdown
  value={value}
  onChange={setValue}
  isInvalid={Boolean(error)}
>
  <CheckboxesDropdown.Button theme={CheckboxesDropdownButtonTheme}>
    <CheckboxesDropdown.CheckboxSelectAll
      theme={CheckboxLightTheme}
      aria-label="Select all"
    />
    <CheckboxesDropdown.Value
      theme={CheckboxesDropdownValueTheme}
      id="cities"
      aria-describedby={error ? 'cities-error' : undefined}
      labels={{
        none: 'None selected',
        all: 'All',
        more: (count) => `+${count} options`,
      }}
    />
    <CheckboxesDropdown.Arrow theme={CheckboxesDropdownArrowTheme} />
  </CheckboxesDropdown.Button>
  <CheckboxesDropdown.List theme={CheckboxesDropdownListTheme}>
    <CheckboxesDropdown.Search theme={CheckboxesDropdownSearchTheme}>
      <CheckboxesDropdown.SearchIcon
        theme={CheckboxesDropdownSearchIconTheme}
      />
      <CheckboxesDropdown.SearchInput
        theme={CheckboxesDropdownSearchInputTheme}
        aria-label="Search"
        placeholder="Search"
      />
      <CheckboxesDropdown.SearchClear
        theme={CheckboxesDropdownSearchClearTheme}
      />
    </CheckboxesDropdown.Search>
    <CheckboxesDropdown.Options>
      <CheckboxesDropdown.SelectAllItem
        theme={CheckboxesDropdownSelectAllItemTheme}
      >
        <CheckboxesDropdown.CheckboxSelectAll theme={CheckboxLightTheme} />
        <CheckboxesDropdown.SelectAllOption
          labels={{ selectAll: 'Select all', selectNone: 'Select none' }}
        />
      </CheckboxesDropdown.SelectAllItem>
      {cities.map((item) => (
        <CheckboxesDropdown.Item
          key={item.value}
          theme={CheckboxesDropdownItemTheme}
          item={item}
        >
          <CheckboxesDropdown.Checkbox theme={CheckboxLightTheme} />
          <CheckboxesDropdown.Option>{item.option}</CheckboxesDropdown.Option>
        </CheckboxesDropdown.Item>
      ))}
    </CheckboxesDropdown.Options>
    <CheckboxesDropdown.Empty theme={CheckboxesDropdownEmptyTheme}>
      No options found
    </CheckboxesDropdown.Empty>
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

`none` is the text of an empty selection. In a filter it usually means no restriction, so pass the name of the filter, such as "Cities". In a form pass a text such as "None selected".

## Component API

### `CheckboxesDropdown`

| Prop            | Type                            | Default | Description                                                  |
| --------------- | ------------------------------- | ------- | ------------------------------------------------------------ |
| `value`         | `SelectItem[]`                  | —       | Selected options in the order of selection (controlled)      |
| `defaultValue`  | `SelectItem[]`                  | `[]`    | Initially selected options (uncontrolled)                    |
| `onChange`      | `(value: SelectItem[]) => void` | —       | Called with the new selection after each change              |
| `isOpen`        | `boolean`                       | —       | Whether the panel is open (controlled)                       |
| `isDefaultOpen` | `boolean`                       | `false` | Whether the panel is open at first (uncontrolled)            |
| `onOpenChange`  | `(isOpen: boolean) => void`     | —       | Called when the panel asks to open or to close               |
| `isInvalid`     | `boolean`                       | `false` | Error colour of the border; the error text is the consumer's |
| `isDisabled`    | `boolean`                       | `false` | Blocks opening and changing the value                        |

### Parts

| Part                            | Element        | Props                                                                                                                |
| ------------------------------- | -------------- | -------------------------------------------------------------------------------------------------------------------- |
| `Button`                        | `div`          | `theme`, `isLoading` (`false`): a spinner in place of the arrow, blocks the checkbox; `children`                     |
| `CheckboxSelectAll`, `Checkbox` | kit `Checkbox` | `theme` and the props of `Checkbox` without its state; `className` goes to the wrapper, the rest to the input        |
| `Value`                         | `button`       | `theme`, `labels: { none, all, more: (count) => ReactNode }`, `maxVisibleValues` (`5`), attributes of `button`       |
| `Arrow`                         | `span`         | `theme`, `children` — own icon                                                                                       |
| `List`                          | panel `div`    | `theme`, `children`, `container`, `className`; no `ref`                                                              |
| `Search`                        | `div`          | `theme`, `value`, `onChange`, `onSearch`, `filter` (required with `onSearch`), `searchDelay` — as in `Select.Search` |
| `SearchIcon`                    | `span`         | `theme`, `children`                                                                                                  |
| `SearchInput`                   | `input`        | `theme`, attributes of `input`                                                                                       |
| `SearchClear`                   | `button`       | `theme`, attributes of `button`                                                                                      |
| `Options`                       | `ul`           | `children`, `onLoadMore`                                                                                             |
| `SelectAllItem`                 | `li`           | `theme`, `children`                                                                                                  |
| `SelectAllOption`               | `span`         | `labels: { selectAll, selectNone }`, the props of `Option`                                                           |
| `Item`                          | `li`           | `theme`, `item`, `children`                                                                                          |
| `Icon`                          | `span`         | `theme`, `children`                                                                                                  |
| `Option`                        | `span`         | `children`, `title`                                                                                                  |
| `Loading`                       | `div`          | `isLoading` (required), `children` — as in `Select.Loading`                                                          |
| `Empty`, `LoadingMore`          | `div`          | `theme`, `children` — as in `Select`                                                                                 |

## Selection

- The selection is none, some or all: all when every passed option of a complete list is selected. The list is complete when `Options` has no `onLoadMore` and `Search` does not pass `filter={null}`; otherwise more options may exist outside it, so `Value` lists the selected options and the checkbox shows a dash.
- The root reads the options from the tree without mounting the panel: the direct children with `item` of `Options`, which is a direct child of `List`, which is a direct child of the root. Options inside a fragment or a wrapper are not found, so the checkbox of the border and the select all row do not see them.
- The select all row and the checkbox of the border select every passed option when none is selected and clear the whole value otherwise, values that are not among the options included. Without options they do nothing.
- A selected value that is not among the options, e.g. one on a page that is not loaded yet, stays selected and is shown by its `option`.
- The select all row is hidden while a query is applied and when there are no options.

## Controlled and Uncontrolled Modes

The dropdown is controlled when `value` is passed and the open state when `isOpen` is passed, even if the value is `undefined`. `onChange` and `onOpenChange` are called in both modes.

## Theming

Every part with a look of its own requires a `theme` and sets its class on its own element, so a part looks the same inside the dropdown and in a `container`. The root, `Options`, `Option`, `SelectAllOption` and `Loading` have no theme: `Option` and `SelectAllOption` take the font and the color of their row, own content of `Options` and `Loading` takes the font of the page. The theme object must be a stable reference: a module-level constant or a `useMemo` result.

```tsx
import {
  CheckboxesDropdownListTheme,
  type CheckboxesDropdownListThemeType,
} from '@kommo-crm/crm-react-ui-kit/CheckboxesDropdown';

const HighLayerListTheme: CheckboxesDropdownListThemeType = {
  ...CheckboxesDropdownListTheme,
  '--crm-ui-kit-list-z-index': '2000',
};
```

`CheckboxSelectAll` and `Checkbox` take a theme of the kit `Checkbox`. These parts take the themes of `Search` and `Select` under the names of the dropdown:

| Part          | Theme                                | Same as                  |
| ------------- | ------------------------------------ | ------------------------ |
| `Search`      | `CheckboxesDropdownSearchTheme`      | `SearchPrimaryTheme`     |
| `SearchIcon`  | `CheckboxesDropdownSearchIconTheme`  | `SearchIconTheme`        |
| `SearchInput` | `CheckboxesDropdownSearchInputTheme` | `SearchInputTheme`       |
| `SearchClear` | `CheckboxesDropdownSearchClearTheme` | `SearchClearTheme`       |
| `Empty`       | `CheckboxesDropdownEmptyTheme`       | `SelectEmptyTheme`       |
| `LoadingMore` | `CheckboxesDropdownLoadingMoreTheme` | `SelectLoadingMoreTheme` |

### CheckboxesDropdownButtonTheme

`Button` draws the border of the keyboard focus over its own one. It takes the width and the radius of that border until the theme sets others. In a theme without a border set `focus-visible-border-width`, otherwise the focus is not visible, and write the width of the border as `0px`, not `0`. `Value` has to be a direct child of `Button`: inside a wrapper its focus does not color the border.

| Token                                                                 | Default                                                      | What it sets                                          |
| --------------------------------------------------------------------- | ------------------------------------------------------------ | ----------------------------------------------------- |
| `--crm-ui-kit-checkboxes-dropdown-button-min-height`                  | `36px`                                                       | Smallest height                                       |
| `--crm-ui-kit-checkboxes-dropdown-button-padding`                     | `7px 8px`                                                    | Padding                                               |
| `--crm-ui-kit-checkboxes-dropdown-button-spacing`                     | `8px`                                                        | Spacing between the checkbox, the value and the arrow |
| `--crm-ui-kit-checkboxes-dropdown-button-border-width`                | `1px`                                                        | Border width                                          |
| `--crm-ui-kit-checkboxes-dropdown-button-border-radius`               | `var(--crm-ui-kit-border-radius-default)`                    | Border radius                                         |
| `--crm-ui-kit-checkboxes-dropdown-button-border-color`                | `var(--crm-ui-kit-palette-border-default)`                   | Border color                                          |
| `--crm-ui-kit-checkboxes-dropdown-button-invalid-border-color`        | `var(--crm-ui-kit-palette-border-error)`                     | Border color with `isInvalid`                         |
| `--crm-ui-kit-checkboxes-dropdown-button-focus-visible-border-width`  | `var(--crm-ui-kit-checkboxes-dropdown-button-border-width)`  | Border width while `Value` has the keyboard focus     |
| `--crm-ui-kit-checkboxes-dropdown-button-focus-visible-border-radius` | `var(--crm-ui-kit-checkboxes-dropdown-button-border-radius)` | Border radius while `Value` has the keyboard focus    |
| `--crm-ui-kit-checkboxes-dropdown-button-focus-visible-border-color`  | `var(--crm-ui-kit-palette-focus-visible-color)`              | Border color while `Value` has the keyboard focus     |
| `--crm-ui-kit-checkboxes-dropdown-button-background-color`            | `var(--crm-ui-kit-palette-background-primary)`               | Background                                            |
| `--crm-ui-kit-checkboxes-dropdown-button-hover-background-color`      | `var(--crm-ui-kit-palette-background-secondary-100)`         | Background under the pointer                          |
| `--crm-ui-kit-checkboxes-dropdown-button-disabled-opacity`            | `0.5`                                                        | Opacity with `isDisabled`                             |

### CheckboxesDropdownValueTheme

| Token                                                | Default                                  | What it sets                         |
| ---------------------------------------------------- | ---------------------------------------- | ------------------------------------ |
| `--crm-ui-kit-checkboxes-dropdown-value-color`       | `var(--crm-ui-kit-palette-text-primary)` | Text color                           |
| `--crm-ui-kit-checkboxes-dropdown-value-font-size`   | `var(--crm-ui-kit-base-font-size)`       | Font size                            |
| `--crm-ui-kit-checkboxes-dropdown-value-line-height` | `20px`                                   | Line height                          |
| `--crm-ui-kit-checkboxes-dropdown-value-spacing`     | `8px`                                    | Spacing between the selected options |

### CheckboxesDropdownArrowTheme

| Token                                                  | Default                                          | What it sets                               |
| ------------------------------------------------------ | ------------------------------------------------ | ------------------------------------------ |
| `--crm-ui-kit-checkboxes-dropdown-arrow-size`          | `20px`                                           | Width and height                           |
| `--crm-ui-kit-checkboxes-dropdown-arrow-color`         | `var(--crm-ui-kit-palette-text-primary)`         | Color of the arrow                         |
| `--crm-ui-kit-checkboxes-dropdown-arrow-loading-color` | `var(--crm-ui-kit-palette-spinner-border-color)` | Color of the spinner in place of the arrow |

### CheckboxesDropdownListTheme

The type is `CheckboxesDropdownListThemeType`, the theme type of the kit `DropdownList`. The width and the largest height count the border of the same theme, so the panel with the border is as wide as `Button` and not higher than 300px.

| Token                                | Default                                                 | What it sets                                               |
| ------------------------------------ | ------------------------------------------------------- | ---------------------------------------------------------- |
| `--crm-ui-kit-list-top`              | `0px`                                                   | Shift from the top of the root                             |
| `--crm-ui-kit-list-left`             | `0px`                                                   | Shift from the left of the root                            |
| `--crm-ui-kit-list-width`            | `calc(100% - 2 * var(--crm-ui-kit-list-border-width))`  | Width without the border                                   |
| `--crm-ui-kit-list-max-height`       | `calc(300px - 2 * var(--crm-ui-kit-list-border-width))` | Largest height without the border                          |
| `--crm-ui-kit-list-padding-right`    | `0px`                                                   | Padding on the right                                       |
| `--crm-ui-kit-list-margin-right`     | `0px`                                                   | Margin on the right                                        |
| `--crm-ui-kit-list-border-width`     | `1px`                                                   | Border width                                               |
| `--crm-ui-kit-list-border-style`     | `solid`                                                 | Border style                                               |
| `--crm-ui-kit-list-border-color`     | `var(--crm-ui-kit-palette-border-default)`              | Border color                                               |
| `--crm-ui-kit-list-border-radius`    | `var(--crm-ui-kit-border-radius-default)`               | Border radius                                              |
| `--crm-ui-kit-list-background-color` | `var(--crm-ui-kit-palette-background-primary)`          | Background                                                 |
| `--crm-ui-kit-list-color`            | `var(--crm-ui-kit-palette-text-primary)`                | Text color of `Empty` and of own content outside the rows  |
| `--crm-ui-kit-list-outline`          | `none`                                                  | Outline                                                    |
| `--crm-ui-kit-list-z-index`          | `1000`                                                  | Layer of the panel, not lower than the layer of its button |

### CheckboxesDropdownItemTheme

The row sets the spacing after its checkbox only. The consumer spaces the elements of own content.

| Token                                                          | Default                                        | What it sets                                                          |
| -------------------------------------------------------------- | ---------------------------------------------- | --------------------------------------------------------------------- |
| `--crm-ui-kit-checkboxes-dropdown-item-min-height`             | `36px`                                         | Smallest height                                                       |
| `--crm-ui-kit-checkboxes-dropdown-item-padding`                | `8px`                                          | Padding                                                               |
| `--crm-ui-kit-checkboxes-dropdown-item-padding-inline-end`     | `32px`                                         | Padding at the end, which keeps the content off the scroll bar        |
| `--crm-ui-kit-checkboxes-dropdown-item-spacing`                | `8px`                                          | Spacing after the checkbox                                            |
| `--crm-ui-kit-checkboxes-dropdown-item-color`                  | `var(--crm-ui-kit-palette-text-primary)`       | Text color                                                            |
| `--crm-ui-kit-checkboxes-dropdown-item-font-size`              | `var(--crm-ui-kit-base-font-size)`             | Font size                                                             |
| `--crm-ui-kit-checkboxes-dropdown-item-line-height`            | `20px`                                         | Line height                                                           |
| `--crm-ui-kit-checkboxes-dropdown-item-background-color`       | `var(--crm-ui-kit-palette-background-primary)` | Background                                                            |
| `--crm-ui-kit-checkboxes-dropdown-item-hover-background-color` | `var(--crm-ui-kit-palette-background-default)` | Background under the pointer and of the row highlighted by the arrows |

### CheckboxesDropdownSelectAllItemTheme

The values are those of `CheckboxesDropdownItemTheme`, except the text color.

| Token                                                                     | Default                                          | What it sets                                                          |
| ------------------------------------------------------------------------- | ------------------------------------------------ | --------------------------------------------------------------------- |
| `--crm-ui-kit-checkboxes-dropdown-select-all-item-min-height`             | `36px`                                           | Smallest height                                                       |
| `--crm-ui-kit-checkboxes-dropdown-select-all-item-padding`                | `8px`                                            | Padding                                                               |
| `--crm-ui-kit-checkboxes-dropdown-select-all-item-padding-inline-end`     | `32px`                                           | Padding at the end, which keeps the content off the scroll bar        |
| `--crm-ui-kit-checkboxes-dropdown-select-all-item-spacing`                | `8px`                                            | Spacing after the checkbox                                            |
| `--crm-ui-kit-checkboxes-dropdown-select-all-item-color`                  | `var(--crm-ui-kit-palette-text-secondary-light)` | Text color                                                            |
| `--crm-ui-kit-checkboxes-dropdown-select-all-item-font-size`              | `var(--crm-ui-kit-base-font-size)`               | Font size                                                             |
| `--crm-ui-kit-checkboxes-dropdown-select-all-item-line-height`            | `20px`                                           | Line height                                                           |
| `--crm-ui-kit-checkboxes-dropdown-select-all-item-background-color`       | `var(--crm-ui-kit-palette-background-primary)`   | Background                                                            |
| `--crm-ui-kit-checkboxes-dropdown-select-all-item-hover-background-color` | `var(--crm-ui-kit-palette-background-default)`   | Background under the pointer and of the row highlighted by the arrows |

### CheckboxesDropdownIconTheme

| Token                                           | Default | What it sets           |
| ----------------------------------------------- | ------- | ---------------------- |
| `--crm-ui-kit-checkboxes-dropdown-icon-size`    | `20px`  | Width and height       |
| `--crm-ui-kit-checkboxes-dropdown-icon-spacing` | `6px`   | Spacing after the icon |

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
- While `Button` has `isLoading`, the checkbox of the border keeps its look and ignores clicks (`aria-disabled`); `isDisabled` greys it out. A list opened before `isDisabled` still closes.
- `isLoading` of `CheckboxesDropdown.Button` and `isLoading` of `CheckboxesDropdown.Loading` are two different flags. The one of `Button` is the spinner in place of the arrow and blocks the checkbox of the border: pass it while the dropdown has no options to show. The one of `Loading` is the row in place of the options: keep the part in the panel and pass `true` while a request of the search runs. With `filter={null}` the part also shows itself from the first letter, while the query waits for `searchDelay`; the arrow and the checkbox of the border do not change then.
