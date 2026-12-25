# Select

## Search

Place `Select.Search` above `Select.Options` inside `Select.List`. In a plain list, put `Select.Item` directly inside `Select.List`.

```tsx
import {
  Select,
  SelectButtonLightTheme,
  SelectEmptyValueItemTheme,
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
        theme={SelectEmptyValueItemTheme}
      />
      {bots.map((item) => (
        <Select.Item key={item.value} item={item} theme={SelectItemTheme} />
      ))}
    </Select.Options>
    <Select.Empty theme={SelectStatusTheme}>No options found</Select.Empty>
  </Select.List>
</Select>;
```

The options are filtered on each change of the trimmed query. `onSearch` gets the trimmed query on each change, or `searchDelay` milliseconds after the last change; Enter and arrow keys send a pending query at once, and clearing or closing the list calls `onSearch('')` at once. With `onSearch`, `filter` is required: a function, or `null` when the server supplies the results. For server search pass a pause, e.g. `searchDelay={300}`: without it typing "welcome" sends seven requests. Pass `value` and `onChange` to control the text. Keep `Select.Loading` in the list box and pass `isLoading`: `true` as soon as `onSearch` starts a request, otherwise a quick Enter selects an option of the previous answer. With `filter={null}` it also shows itself from the first letter, while the query waits for `searchDelay`. Mount `Select.Error` on failure. The first child of `Select.Error` shrinks and the rest stay whole: put a long text into `Text` with `isEllipsis` before the retry link. For pagination, pass `onLoadMore` to `Select.Options` while another page is available and mount `Select.LoadingMore` after its items while that page loads.

To plug in a local search engine, pass a factory to `Select.Search.filter`. It receives the trimmed query on each change and returns a predicate for each item. The type of the factory is `SelectFilter`. A new factory checks the query again, so keep it with `useCallback` and change it when the engine data changes. For example, an engine can search an index once and return the matching values:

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

Place `Select.EmptyValueItem` directly inside `Select.Options` to offer a selectable empty value. It accepts the same item and children as `Select.Item` and takes `SelectEmptyValueItemTheme`, which makes its text grey. A non-empty query hides it at once, with `filter={null}` too. `Select.Empty` displays a message when there are zero visible options. It counts the options of `Select.Options`: without `Select.Options` in the list box it shows nothing.
