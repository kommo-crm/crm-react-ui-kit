# Select

## Search

Place `Select.Search` above `Select.Options` inside `Select.List`. In a plain list, put `Select.Item` directly inside `Select.List`.

```tsx
import {
  Select,
  SelectButtonLightTheme,
  SelectItemTheme,
  SelectListTheme,
  SelectRootTheme,
  SelectSearchTheme,
  SelectStatusTheme,
} from '@kommo-crm/crm-react-ui-kit/Select';

<Select theme={SelectRootTheme}>
  <Select.Button theme={SelectButtonLightTheme}>
    <Select.Value placeholder="Bot" />
  </Select.Button>
  <Select.List theme={SelectListTheme}>
    <Select.Search theme={SelectSearchTheme}>
      <Select.SearchIcon />
      <Select.SearchInput aria-label="Search bots" placeholder="Search" />
      <Select.SearchClear />
    </Select.Search>
    <Select.Options>
      <Select.EmptyValueItem
        item={{ value: 0, option: 'No bot selected' }}
        theme={SelectItemTheme}
      />
      {bots.map((item) => (
        <Select.Item key={item.value} item={item} theme={SelectItemTheme} />
      ))}
    </Select.Options>
    <Select.Empty theme={SelectStatusTheme}>No options found</Select.Empty>
  </Select.List>
</Select>;
```

The field applies a trimmed query after 150 ms. Clearing, Enter and arrow keys apply a pending change immediately. Pass `value` and `onChange` to control the text. Use `filter={null}` with `onSearch` when the server supplies the results. Mount `Select.Loading` during a request or `Select.Error` on failure. The first child of `Select.Error` shrinks and the rest stay whole: put a long text into `Text` with `isEllipsis` before the retry link. For pagination, pass `onLoadMore` to `Select.Options` while another page is available and mount `Select.LoadingMore` after its items while that page loads.

To plug in a local search engine, pass a factory to `Select.Search.filter`. It receives the trimmed query once and returns a predicate for each item. A new factory checks the applied query again, so keep it with `useCallback` and change it when the engine data changes. For example, an engine can search an index once and return the matching values:

```tsx
const filter = useCallback(
  (query: string) => {
    const values = new Set(findMatchingValues(index, query));
    return (item: SelectItem) => values.has(item.value);
  },
  [index]
);

const field = (
  <Select.Search theme={SelectSearchTheme} filter={filter}>
    <Select.SearchInput aria-label="Search bots" />
  </Select.Search>
);
```

Place `Select.EmptyValueItem` directly inside `Select.Options` to offer a selectable empty value. It accepts the same item, theme and children as `Select.Item`. An applied non-empty query hides it even in server mode. `Select.Empty` displays a message when there are zero visible options.

## Groups of options

Wrap options in `Select.Group` to show them under a title. A click on a title scrolls the list to its group. `stickyTitles` of `Select.Options` sets the titles that stay in view while the list scrolls:

- `single`, the default: only the title of the current group, at the top. The next title pushes it out.
- `stack`: all titles. The passed ones collect at the top, the next ones wait at the bottom. They take the place of the options, so use `single` for a list with many groups: with the default height and a search field, one option fits between six titles and none between seven.

```tsx
<Select.Options>
  {groups.map(({ id, title, items }) => (
    <Select.Group key={id} theme={SelectGroupTheme} title={title}>
      {items.map((item) => (
        <Select.Item key={item.value} item={item} theme={SelectItemTheme} />
      ))}
    </Select.Group>
  ))}
</Select.Options>
```

- `Select.Group` is a direct child of `Select.Options`, and the options are direct children of the group. A wrapper component around an option takes the prop `item`; without it, or in a fragment, the option is not recognized. A group that is not a direct child throws an error.
- The other children of a group follow its options and are hidden together with the group. `Select.LoadingMore` goes after the groups, directly inside `Select.Options`.
- Each `value` is unique in the whole list, not only in its group. Titles can repeat.
- The search looks through the options, not through the titles. A group without a found option is hidden.
- Options outside the groups go before the first group, for example `Select.EmptyValueItem`.
- All groups of a list use the same `--crm-ui-kit-select-group-title-height`: the places of the titles in a stack are counted from it.
- To keep the list in place on a click on a title, call `event.preventDefault()` in `onClick` of the group.
