# `Suggest` Component Usage Documentation

A text field with a list of suggestions. The user types, the list shows the options that match, and one of them becomes the value. The focus stays in the field all the time.

## Table of Contents

- [Overview](#overview)
- [Installation](#installation)
- [Basic Usage](#basic-usage)
- [Component API](#component-api)
- [Text That Is Not Selected](#text-that-is-not-selected)
- [Search](#search)
- [Loading in Portions](#loading-in-portions)
- [Opening the List](#opening-the-list)
- [Groups of Options](#groups-of-options)
- [Creating an Option](#creating-an-option)
- [Controlled and Uncontrolled Modes](#controlled-and-uncontrolled-modes)
- [Theming](#theming)
- [Keyboard Navigation](#keyboard-navigation)
- [Accessibility](#accessibility)
- [Notes](#notes)

## Overview

- `Suggest` — the root that stores the value and the opening; it renders no element
- `Suggest.Field` — the element around one field: it stores the text, searches and connects the field to the list
- `Suggest.Input`, `Suggest.InlineInput`, `Suggest.TextArea` — the fields of the kit with a spinner
- `Suggest.List` — the panel with the options, as wide as the field
- `Suggest.Group` — options with a common name
- `Suggest.GroupTitle` — the title of a group, which stays in view
- `Suggest.Item` — an option
- `Suggest.LoadingMore` — the row after the options while the next portion loads
- `Suggest.Empty` — the row shown when no option matches
- `Suggest.Error` — the row shown when the options fail to load

## Installation

```typescript
import {
  Suggest,
  SuggestFieldTheme,
  SuggestItemTheme,
  SuggestListTheme,
} from '@kommo-crm/crm-react-ui-kit/Suggest';
```

## Basic Usage

```tsx
import { useState } from 'react';
import { InputLightTheme } from '@kommo-crm/crm-react-ui-kit/Input';
import {
  Suggest,
  SuggestEmptyTheme,
  SuggestFieldTheme,
  type SuggestItem,
  SuggestItemTheme,
  SuggestListTheme,
} from '@kommo-crm/crm-react-ui-kit/Suggest';

const companies: SuggestItem[] = [
  { value: 1, option: 'Northwind Traders' },
  { value: 2, option: 'Blue Harbor' },
];

function CompanyField() {
  const [company, setCompany] = useState<SuggestItem | null>(null);

  return (
    <Suggest value={company} onChange={setCompany}>
      <Suggest.Field theme={SuggestFieldTheme}>
        <Suggest.Input theme={InputLightTheme} aria-label="Company" />
      </Suggest.Field>
      <Suggest.List theme={SuggestListTheme}>
        {companies.map((item) => (
          <Suggest.Item key={item.value} item={item} theme={SuggestItemTheme} />
        ))}
        <Suggest.Empty theme={SuggestEmptyTheme}>Nothing found</Suggest.Empty>
      </Suggest.List>
    </Suggest>
  );
}
```

## Component API

### [Suggest](./Suggest.tsx)

| Prop            | Type                                  | Default | Description                                                                                                   |
| --------------- | ------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------- |
| `value`         | `SuggestItem \| null`                 | —       | Selected option in controlled mode                                                                            |
| `defaultValue`  | `SuggestItem \| null`                 | `null`  | Initially selected option in uncontrolled mode                                                                |
| `onChange`      | `(item: SuggestItem \| null) => void` | —       | Called with the selected option, and with `null` when the user edits the text of a selected option and leaves |
| `isOpen`        | `boolean`                             | —       | Whether the list is open, in controlled mode. It does not move the focus to the field                         |
| `isDefaultOpen` | `boolean`                             | `false` | Whether the list is open on the first render, in uncontrolled mode                                            |
| `onOpenChange`  | `(isOpen: boolean) => void`           | —       | Called when the list opens or closes by itself                                                                |
| `isLoading`     | `boolean`                             | `false` | The options are loading: the fields of the kit show a spinner, the list opens with the answer                 |

`SuggestItem` has a unique `value`, an `option` and an optional `title`. `title` is the text in the field and in the native tooltip; it is required when `option` is an element.

### [Suggest.Field](./components/Field/SuggestField.tsx)

| Prop                    | Type                      | Default                     | Description                                                                                                                    |
| ----------------------- | ------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `children`              | `ReactElement`            | —                           | **Required.** One field                                                                                                        |
| `theme`                 | `SuggestFieldThemeType`   | —                           | **Required.** Theme of the completion. The field inside has a theme of its own                                                 |
| `value`                 | `string`                  | —                           | Text of the field in controlled mode                                                                                           |
| `defaultValue`          | `string`                  | text of the selected option | Initial text in uncontrolled mode                                                                                              |
| `onChange`              | `(text: string) => void`  | —                           | Called when `Suggest` changes the text: typing, selecting, Escape, a refused `null`. Not called for a new `value` of `Suggest` |
| `filter`                | `SuggestFilter \| null`   | search by words             | Check of the options for a query; `null` shows them as they are. Required together with `onSearch`                             |
| `onSearch`              | `(query: string) => void` | —                           | Called with the trimmed query                                                                                                  |
| `searchDelay`           | `number`                  | —                           | Pause before `onSearch`, in milliseconds                                                                                       |
| `minQueryLength`        | `number`                  | `0`                         | Number of characters from which the search starts                                                                              |
| `isAutocompleteEnabled` | `boolean`                 | `false`                     | Completes the query with the rest of the highlighted option, in a single-line field                                            |

`ref`, `className` and the rest of the props go to the `div` around the field, which is as wide as its parent.

### [Suggest.Input](./components/Input/SuggestInput.tsx), [Suggest.InlineInput](./components/InlineInput/SuggestInlineInput.tsx) and [Suggest.TextArea](./components/TextArea/SuggestTextArea.tsx)

Take the props of `Input`, `InlineInput` and `TextArea`, `theme` included, without the text, the role and the ARIA attributes that `Suggest.Field` sets. `isPlaceholderVisibleOnFocus` is `true` by default.

While the options load, a spinner takes the place of `after`. `Suggest.TextArea` shows it in the top right corner, and its place is always free of the text.

### A Field of Your Own

`Suggest.Field` takes an `input`, a `textarea` or a component that passes `ref`, `value`, `onChange` with the native event and the rest of the props to one of them:

```tsx
<Suggest.Field theme={SuggestFieldTheme}>
  <input aria-label="Company" />
</Suggest.Field>
```

- For the fields of the kit use `Suggest.Input`, `Suggest.InlineInput` and `Suggest.TextArea`. A plain `Input` works too, but it has no spinner, and the list stands under its native `input` and not under the frame.
- The list is as wide as the `input` or the `textarea` itself.
- The handlers of the field run before the ones of `Suggest`, and `event.preventDefault()` cancels the one of `Suggest`.
- Set the text on `Suggest.Field`: `value`, `defaultValue`, `role` and the ARIA attributes of the list on the field itself would replace the ones of `Suggest`.
- `disabled`, also from a `fieldset`, and `readOnly` keep the list closed. `Suggest` reads them from the element.
- A component without `forwardRef` leaves the list closed. A `ref` on another element, a fragment and several elements throw an error.

### [Suggest.List](./components/List/SuggestList.tsx)

| Prop                 | Type                   | Default  | Description                                                                 |
| -------------------- | ---------------------- | -------- | --------------------------------------------------------------------------- |
| `theme`              | `SuggestListThemeType` | —        | **Required.** Theme of the panel. The parts inside have themes of their own |
| `isHighlightEnabled` | `boolean`              | `false`  | Marks the part of an option that matches the query                          |
| `onLoadMore`         | `() => void`           | —        | Called on scrolling to the end of the options, to load the next portion     |
| `stickyTitles`       | `'single' \| 'stack'`  | `single` | Titles of the groups that stay in view while the list scrolls               |

The list renders at the end of the page, below the field, or above it when there is no place below. The side is chosen once per opening. When there is no place on both sides, the page or the nearest scrolled parent scrolls to show the list, and the field stays in view.

### [Suggest.Group](./components/Group/SuggestGroup.tsx)

Holds `Suggest.GroupTitle` and the options, and has no theme. The rest of the props go to the `li`, `aria-label` and `aria-labelledby` — to the `ul` of the options. Give an `aria-label` to a group without a title.

### [Suggest.GroupTitle](./components/GroupTitle/SuggestGroupTitle.tsx)

| Prop              | Type                         | Default            | Description                                                                                                        |
| ----------------- | ---------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------ |
| `children`        | `ReactNode`                  | —                  | **Required.** Name of the group, one line. A string shows in full in the native tooltip; for elements pass `title` |
| `theme`           | `SuggestGroupTitleThemeType` | —                  | **Required.** Theme of the title                                                                                   |
| `backgroundColor` | `string`                     | color of the theme | Background of the title, any CSS color                                                                             |

### [Suggest.Item](./components/Item/SuggestItem.tsx)

| Prop    | Type                   | Default | Description                                                          |
| ------- | ---------------------- | ------- | -------------------------------------------------------------------- |
| `item`  | `SuggestItem`          | —       | **Required.** Value and text of the option                           |
| `theme` | `SuggestItemThemeType` | —       | **Required.** Theme of the option and of the marked part of its text |

Takes the attributes of `li` without `id`, `role` and `aria-selected`. Keep the same `item` objects between renders, e.g. outside the component or with `useMemo`: an option with a new object renders again on each letter.

### [Suggest.LoadingMore](./components/LoadingMore/SuggestLoadingMore.tsx)

Row with the spinner of the kit, or with `children` in its place. It stands after the options wherever it is among the children of the list, and does not show without options. Requires `theme` of `SuggestLoadingMoreThemeType`.

### [Suggest.Empty](./components/Empty/SuggestEmpty.tsx) and [Suggest.Error](./components/Error/SuggestError.tsx)

Rows with a text of the consumer. `Suggest.Empty` shows by itself when no option matches; without it such a list is closed. Render `Suggest.Error` only after a failed request: it hides the options and `Suggest.Empty`. Both require `theme`: `SuggestEmptyThemeType` and `SuggestErrorThemeType`.

## Text That Is Not Selected

The value changes only when an option is selected or the user leaves the field. A press outside counts as leaving even when it keeps the focus in the field, e.g. on a button that calls `preventDefault()` on `mousedown`.

- The user edits the text of the selected option and leaves: `onChange(null)` is called once, the text stays.
- Ignore that `null` to require a selection: the text of the selected option comes back.
- Escape in a single-line field closes the list and brings the text of the selected option back, or clears the field when nothing is selected. In a `textarea` it only closes the list: the text stays, and the edit goes on.

## Search

Without `filter` every word of the query has to be found inside its own word of the option, case-insensitive and in any order. Pass a function to search in another way: it gets the query and returns the check of one option. Keep it with `useCallback`.

Options from a server:

```tsx
<Suggest value={company} onChange={setCompany} isLoading={isLoading}>
  <Suggest.Field
    theme={SuggestFieldTheme}
    filter={null}
    minQueryLength={3}
    onSearch={loadCompanies}
    searchDelay={700}
  >
    <Suggest.Input theme={InputLightTheme} aria-label="Company" />
  </Suggest.Field>
  <Suggest.List theme={SuggestListTheme}>
    {companies.map((item) => (
      <Suggest.Item key={item.value} item={item} theme={SuggestItemTheme} />
    ))}
    {isFailed && (
      <Suggest.Error theme={SuggestErrorTheme}>
        Couldn't load the options.{' '}
        <Link theme={LinkPrimaryTheme} href="#" onClick={retry}>
          Try again
        </Link>
      </Suggest.Error>
    )}
    <Suggest.Empty theme={SuggestEmptyTheme}>Nothing found</Suggest.Empty>
  </Suggest.List>
</Suggest>
```

- The spinner shows from the first letter that starts a search: while the query waits for `searchDelay`, and then with `isLoading`. Set `isLoading` in `onSearch` itself, otherwise the spinner disappears between the two.
- An open list keeps the previous options until the answer comes. They cannot be selected in the meantime.
- The arrows and Enter send a pending query at once. So does a query that becomes empty, unless `minQueryLength` is greater than 0.
- `Link` needs an `href` to be reached with Tab. Call `event.preventDefault()` in its handler.

## Loading in Portions

```tsx
<Suggest.Field
  theme={SuggestFieldTheme}
  filter={null}
  onSearch={search}
  searchDelay={300}
>
  <Suggest.Input theme={InputLightTheme} aria-label="Company" />
</Suggest.Field>
<Suggest.List
  theme={SuggestListTheme}
  onLoadMore={hasNext ? loadNext : undefined}
>
  {companies.map((item) => (
    <Suggest.Item key={item.value} item={item} theme={SuggestItemTheme} />
  ))}
  {isNextLoading && <Suggest.LoadingMore theme={SuggestLoadingMoreTheme} />}
</Suggest.List>
```

- Portions are for a search on a server, with `filter={null}`. A filter in the browser checks only the loaded options: without a match among them the next portion is not asked for.
- `onLoadMore` is called once for each number of options, when the end of the list is in view. A list that fits without a scroll is at its end at once. A new query and a new opening start the count again.
- It is not called while `Suggest.LoadingMore` or `Suggest.Error` is there, or the options of a query are loading. Use `isLoading` for the options of a new query only.
- The scroll and the highlighted option stay in place, even when a portion adds options before them.
- `Suggest.Error` hides all options. Show an error of the next portion in another way, e.g. in `Suggest.LoadingMore`.

## Opening the List

The list opens on focus, a click, typing and, in a single-line field, on the arrows. `isOpen` and `onOpenChange` control it.

- With `isOpen` the list only asks: it stays as it is until the prop changes. The text and the value change anyway.
- An open list is on the page only when the query has `minQueryLength` characters and there is something to show. `onOpenChange` is not called when such a list hides.

## Groups of Options

```tsx
<Suggest.List theme={SuggestListTheme} stickyTitles="single">
  {groups.map(({ title, items }) => (
    <Suggest.Group key={title}>
      <Suggest.GroupTitle theme={SuggestGroupTitleTheme}>
        {title}
      </Suggest.GroupTitle>
      {items.map((item) => (
        <Suggest.Item key={item.value} item={item} theme={SuggestItemTheme} />
      ))}
    </Suggest.Group>
  ))}
</Suggest.List>
```

- `single` keeps the title of the current group at the top. `stack` keeps all titles: the passed ones at the top, the next ones at the bottom. Use `single` for a list with many groups.
- A click on a title scrolls the list to its group; `event.preventDefault()` in `onClick` of the title or the group cancels it.
- Groups with and without a title can stand in one list. Only the titles that are there stay in view.
- A group without a matching option is not rendered. The search does not look through the titles.

## Creating an Option

Add a `Suggest.Item` at the end of the list with the typed text as its `title`, and recognize it by its `value` in `onChange`. Control both `value` of `Suggest` and `value` of `Suggest.Field`: the text stays in the field while the request goes, and the previous value does not.

```tsx
const handleChange = async (item: SuggestItem | null) => {
  if (item?.value !== CREATE) {
    setCompany(item);

    return;
  }

  setCompany(null);
  setIsCreating(true);

  try {
    const created = await createCompany(text.trim());

    setCompany({ value: created.id, option: created.name });
    setText(created.name);
  } catch {
    showError();
  } finally {
    setIsCreating(false);
  }
};
```

A field with `isDisabled` loses the focus. Return it with `focus()` through `ref` after the request.

## Controlled and Uncontrolled Modes

The value, the opening and the text of `Suggest.Field` are controlled independently. The mode of each one is chosen on mount.

- A new `value` changes the text of the field, unless the text is controlled.
- `value` that becomes `null` clears the text. The `null` that answers `onChange(null)` leaves it.
- Set the new `value` in `onChange` itself, not after a request. A `value` that stays the same after `onChange(null)` counts as a refusal and brings the text of the option back; a `null` that comes later clears the field. An option that you refuse leaves its text in the field: control the text to change it.
- A clear button in `after` needs a controlled text: during an edit `value` can be `null` already, and only the text is left to clear.

## Theming

Every part with a look of its own requires a `theme` and sets its class on its own element. `Suggest` and `Suggest.Group` have no theme. The theme object must be a stable reference: a module-level constant or a `useMemo` result.

```tsx
import {
  SuggestListTheme,
  type SuggestListThemeType,
} from '@kommo-crm/crm-react-ui-kit/Suggest';

const LowSuggestListTheme: SuggestListThemeType = {
  ...SuggestListTheme,
  '--crm-ui-kit-suggest-list-max-height': '180px',
};
```

`Suggest.Input`, `Suggest.InlineInput` and `Suggest.TextArea` take the themes of `Input`, `InlineInput` and `TextArea`.

### SuggestFieldTheme

| Token                                           | Default                                         | What it sets            |
| ----------------------------------------------- | ----------------------------------------------- | ----------------------- |
| `--crm-ui-kit-suggest-field-autocomplete-color` | `var(--crm-ui-kit-palette-placeholder-primary)` | Completion in the field |

### SuggestListTheme

| Token                                        | Default                                        | What it sets                                   |
| -------------------------------------------- | ---------------------------------------------- | ---------------------------------------------- |
| `--crm-ui-kit-suggest-list-offset`           | `2px`                                          | Spacing between the field and the panel        |
| `--crm-ui-kit-suggest-list-max-height`       | `298px`                                        | Scrolled part of the panel, without the border |
| `--crm-ui-kit-suggest-list-border-width`     | `1px`                                          | Border width                                   |
| `--crm-ui-kit-suggest-list-border-color`     | `var(--crm-ui-kit-palette-border-default)`     | Border color                                   |
| `--crm-ui-kit-suggest-list-border-radius`    | `4px`                                          | Border radius                                  |
| `--crm-ui-kit-suggest-list-background-color` | `var(--crm-ui-kit-palette-background-primary)` | Background                                     |
| `--crm-ui-kit-suggest-list-box-shadow`       | `0 14px 24px 1px rgba(0, 0, 0, 0.1)`           | Shadow                                         |
| `--crm-ui-kit-suggest-list-z-index`          | `1000`                                         | Layer of the panel                             |

### SuggestGroupTitleTheme

With `stickyTitles="stack"` give the same height to all titles of a list: the place of a title is counted from its own height.

| Token                                                  | Default                                        | What it sets                  |
| ------------------------------------------------------ | ---------------------------------------------- | ----------------------------- |
| `--crm-ui-kit-suggest-group-title-height`              | `36px`                                         | Height                        |
| `--crm-ui-kit-suggest-group-title-padding`             | `0 10px`                                       | Padding                       |
| `--crm-ui-kit-suggest-group-title-font`                | `PT Sans Caption`                              | Font family                   |
| `--crm-ui-kit-suggest-group-title-font-size`           | `12px`                                         | Font size                     |
| `--crm-ui-kit-suggest-group-title-line-height`         | `15px`                                         | Line height                   |
| `--crm-ui-kit-suggest-group-title-font-weight`         | `700`                                          | Font weight                   |
| `--crm-ui-kit-suggest-group-title-letter-spacing`      | `1px`                                          | Letter spacing                |
| `--crm-ui-kit-suggest-group-title-color`               | `var(--crm-ui-kit-color-onyx)`                 | Text color                    |
| `--crm-ui-kit-suggest-group-title-background-color`    | `var(--crm-ui-kit-color-pale-cornflower-blue)` | Background                    |
| `--crm-ui-kit-suggest-group-title-hover-overlay-color` | `var(--crm-ui-kit-color-platinum-translucent)` | Layer over the title on hover |

### SuggestItemTheme

| Token                                                  | Default                                        | What it sets                         |
| ------------------------------------------------------ | ---------------------------------------------- | ------------------------------------ |
| `--crm-ui-kit-suggest-item-padding`                    | `8px 10px`                                     | Padding                              |
| `--crm-ui-kit-suggest-item-font`                       | `PT Sans`                                      | Font family                          |
| `--crm-ui-kit-suggest-item-font-size`                  | `var(--crm-ui-kit-base-font-size)`             | Font size                            |
| `--crm-ui-kit-suggest-item-line-height`                | `20px`                                         | Line height                          |
| `--crm-ui-kit-suggest-item-font-weight`                | `400`                                          | Font weight                          |
| `--crm-ui-kit-suggest-item-color`                      | `var(--crm-ui-kit-palette-text-primary)`       | Text color                           |
| `--crm-ui-kit-suggest-item-hover-background-color`     | `var(--crm-ui-kit-palette-background-default)` | Background of the highlighted option |
| `--crm-ui-kit-suggest-item-highlight-color`            | `var(--crm-ui-kit-color-onyx)`                 | Text of a match                      |
| `--crm-ui-kit-suggest-item-highlight-background-color` | `var(--crm-ui-kit-color-primrose)`             | Background of a match                |

### SuggestLoadingMoreTheme

The font and the color are for `children` in place of the spinner.

| Token                                           | Default                                  | What it sets   |
| ----------------------------------------------- | ---------------------------------------- | -------------- |
| `--crm-ui-kit-suggest-loading-more-min-height`  | `36px`                                   | Minimum height |
| `--crm-ui-kit-suggest-loading-more-padding`     | `0 10px`                                 | Padding        |
| `--crm-ui-kit-suggest-loading-more-font`        | `PT Sans`                                | Font family    |
| `--crm-ui-kit-suggest-loading-more-font-size`   | `var(--crm-ui-kit-base-font-size)`       | Font size      |
| `--crm-ui-kit-suggest-loading-more-line-height` | `20px`                                   | Line height    |
| `--crm-ui-kit-suggest-loading-more-font-weight` | `400`                                    | Font weight    |
| `--crm-ui-kit-suggest-loading-more-color`       | `var(--crm-ui-kit-palette-text-primary)` | Text color     |

### SuggestEmptyTheme

| Token                                    | Default                                  | What it sets   |
| ---------------------------------------- | ---------------------------------------- | -------------- |
| `--crm-ui-kit-suggest-empty-min-height`  | `36px`                                   | Minimum height |
| `--crm-ui-kit-suggest-empty-padding`     | `0 10px`                                 | Padding        |
| `--crm-ui-kit-suggest-empty-font`        | `PT Sans`                                | Font family    |
| `--crm-ui-kit-suggest-empty-font-size`   | `var(--crm-ui-kit-base-font-size)`       | Font size      |
| `--crm-ui-kit-suggest-empty-line-height` | `20px`                                   | Line height    |
| `--crm-ui-kit-suggest-empty-font-weight` | `400`                                    | Font weight    |
| `--crm-ui-kit-suggest-empty-color`       | `var(--crm-ui-kit-palette-text-primary)` | Text color     |

### SuggestErrorTheme

| Token                                    | Default                                        | What it sets   |
| ---------------------------------------- | ---------------------------------------------- | -------------- |
| `--crm-ui-kit-suggest-error-min-height`  | `36px`                                         | Minimum height |
| `--crm-ui-kit-suggest-error-padding`     | `0 10px`                                       | Padding        |
| `--crm-ui-kit-suggest-error-font`        | `PT Sans`                                      | Font family    |
| `--crm-ui-kit-suggest-error-font-size`   | `var(--crm-ui-kit-base-font-size)`             | Font size      |
| `--crm-ui-kit-suggest-error-line-height` | `20px`                                         | Line height    |
| `--crm-ui-kit-suggest-error-font-weight` | `400`                                          | Font weight    |
| `--crm-ui-kit-suggest-error-color`       | `var(--crm-ui-kit-palette-select-error-color)` | Text color     |

## Keyboard Navigation

- **Arrow Down/Up**: Opens the list, then highlights the next/previous option, wrapping around at the ends
- **Enter**: Selects the highlighted option and does not submit the form; with a closed list works as in a usual field, except that with `filter={null}` a query waiting for `searchDelay` is sent first and the form is not. A held key does not submit the form. Enter with Shift, Ctrl, Alt or Meta selects nothing, closes the list and goes to the form
- **Escape**: Closes the list and calls `preventDefault()`; with a closed list is left to the page
- **Tab**: Closes the list without a selection. In a row with a link moves the focus to the link; from the link Tab closes the list and goes on to the control after the field, Shift+Tab returns to the field

In a `textarea` the arrows and Enter work with an open list that has options, and with the text otherwise:

- **Shift+Enter** always breaks the line, Enter with Ctrl, Alt or Meta closes the list and is left to the page
- A line break in a closed list does not open it, any other input does
- A held Enter that has selected an option adds no lines

## Accessibility

- A single-line field has the `combobox` role with `aria-expanded`, `aria-controls` and `aria-activedescendant`. A list with a state row only is not expanded
- A `textarea` stays a `textbox`: ARIA in HTML allows no other role on it. It has `aria-haspopup`, `aria-controls` and `aria-activedescendant`
- The list has the `listbox` role and the name of the field, a group the `group` role named by its title or `aria-label`, an option the `option` role
- `Suggest.Empty` has the `status` role, `Suggest.Error` the `alert` role
- The completion is hidden from screen readers

Give the field a name: `aria-label`, `aria-labelledby` or a `label`.

## Notes

- Options, groups and rows are direct children of `Suggest.List`, options of a group — of `Suggest.Group`. A fragment around them is not recognized
- Each `value` is unique in the whole list. Of the options with the same value the first one is selected
- One `Suggest` has one field
- The kit does not load the fonts: `PT Sans` and `PT Sans Caption` come from the application
