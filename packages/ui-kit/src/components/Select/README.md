# Select

## Search

Use Select.List for a plain list of options. For a searchable list, place the field above Select.Viewport inside Select.Content. Use the same Select package entry point for its parts and themes.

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

<Select.Root theme={SelectRootTheme}>
  <Select.Button theme={SelectButtonLightTheme}>
    <Select.Value placeholder="Bot" />
  </Select.Button>
  <Select.Content theme={SelectListTheme}>
    <Select.Search theme={SelectSearchTheme}>
      <Select.SearchIcon />
      <Select.SearchInput aria-label="Search bots" placeholder="Search" />
      <Select.SearchClear />
    </Select.Search>
    <Select.Viewport>
      <Select.EmptyValueItem
        item={{ value: 0, option: 'No bot selected' }}
        theme={SelectItemTheme}
      />
      {bots.map((item) => (
        <Select.Item key={item.value} item={item} theme={SelectItemTheme} />
      ))}
    </Select.Viewport>
    <Select.Empty theme={SelectStatusTheme}>No options found</Select.Empty>
  </Select.Content>
</Select.Root>;
```

The field applies a trimmed query after 150 ms. Clearing, Enter and arrow keys apply a pending change immediately. Pass `value` and `onChange` to control the text. Use `filter={null}` with `onSearch` when the server supplies the results. Mount `Select.Loading` during a request or `Select.Error` on failure. For pagination, pass `onLoadMore` to the viewport while another page is available and mount `Select.LoadingMore` after its items while that page loads.

To plug in a local search engine, pass a factory to `Select.Search.filter`. It receives the trimmed query once and returns a predicate for each item. For example, an engine can search an index once and return the matching values:

```tsx
<Select.Search
  theme={SelectSearchTheme}
  filter={(query) => {
    const values = new Set(findMatchingValues(query));
    return (item) => values.has(item.value);
  }}
>
  <Select.SearchInput aria-label="Search bots" />
</Select.Search>
```

Place `Select.EmptyValueItem` directly inside the viewport to offer a selectable empty value. It accepts the same item, theme and children as `Select.Item`. An applied non-empty query hides it even in server mode. `Select.Empty` displays a message when there are zero visible options.
