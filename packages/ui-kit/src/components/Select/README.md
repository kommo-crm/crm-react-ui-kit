# Select

## Open state

The Select stores whether the list is open. To store it in the parent, pass `isOpen` and change it in `onOpenChange`:

```tsx
const [isOpen, setIsOpen] = useState(false);

<Select theme={SelectRootTheme} isOpen={isOpen} onOpenChange={setIsOpen}>
  {/* the button and the list */}
</Select>;
```

`onOpenChange` is called in both modes, once for each action that asks to open or to close the list: a click on the button, a selection, Escape, a click outside. A list with `Select.Options` also closes when the focus leaves it. On a selection `onChange` is called first. With `isOpen` the list stays as it is until the parent passes a new value.

## Search

Place `Select.Search` above `Select.Options` inside `Select.List`. In a plain list, put `Select.Item` directly inside `Select.List`.

```tsx
import {
  Select,
  SelectButtonLightTheme,
  SelectEmptyTheme,
  SelectEmptyValueItemTheme,
  SelectItemTheme,
  SelectListTheme,
  SelectRootTheme,
  SelectSearchClearTheme,
  SelectSearchIconTheme,
  SelectSearchInputTheme,
  SelectSearchTheme,
} from '@kommo-crm/crm-react-ui-kit/Select';

<Select theme={SelectRootTheme}>
  <Select.Button theme={SelectButtonLightTheme}>
    <Select.Value placeholder="Bot" />
  </Select.Button>
  <Select.List theme={SelectListTheme}>
    <Select.Search theme={SelectSearchTheme}>
      <Select.SearchIcon theme={SelectSearchIconTheme} />
      <Select.SearchInput
        theme={SelectSearchInputTheme}
        aria-label="Search bots"
        placeholder="Search"
      />
      <Select.SearchClear theme={SelectSearchClearTheme} />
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
    <Select.Empty theme={SelectEmptyTheme}>No options found</Select.Empty>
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
    <Select.SearchInput
      theme={SelectSearchInputTheme}
      aria-label="Search bots"
    />
  </Select.Search>
);
```

Place `Select.EmptyValueItem` directly inside `Select.Options` to offer a selectable empty value. It accepts the same item and children as `Select.Item` and takes a theme of its own, `SelectEmptyValueItemTheme`, which makes its text grey: a change of `SelectItemTheme` does not reach it. A non-empty query hides it at once, with `filter={null}` too. `Select.Empty` displays a message when there are zero visible options. It counts the options of `Select.Options`: without `Select.Options` in the list box it shows nothing.

## Groups of options

Wrap options in `Select.Group` and add `Select.GroupTitle` to show them under a title. A click on a title scrolls the list to its group. `stickyTitles` of `Select.Options` sets the titles that stay in view while the list scrolls:

- `single`, the default: only the title of the current group, at the top. The next title pushes it out.
- `stack`: all titles. The passed ones collect at the top, the next ones wait at the bottom. They take the place of the options, so use `single` for a list with many groups: with the default height and a search field, one option fits between six titles and none between seven.

```tsx
<Select.Options>
  {groups.map(({ id, title, items }) => (
    <Select.Group key={id}>
      <Select.GroupTitle theme={SelectGroupTitleTheme}>
        {title}
      </Select.GroupTitle>
      {items.map((item) => (
        <Select.Item key={item.value} item={item} theme={SelectItemTheme} />
      ))}
    </Select.Group>
  ))}
</Select.Options>
```

- `Select.Group` is a direct child of `Select.Options`, and the options are direct children of the group. A wrapper component around an option takes the prop `item`; without it, or in a fragment, the option is not recognized. A group that is not a direct child throws an error.
- `Select.GroupTitle` is a direct child of `Select.Group`, one for a group, and stands above the options wherever the group has it. Anywhere else it throws an error.
- A title takes one line. A string is cut with an ellipsis and shows in full in the native tooltip. With an icon, a counter or a badge inside, pass the full text to `title`, and set the spacing and the shrinking of the elements yourself.
- A group can go without a title: give it a name for a screen reader with `aria-label`. In a stack it takes no place among the titles.
- The other children of a group follow its options and are hidden together with the group. `Select.LoadingMore` goes after the groups, directly inside `Select.Options`.
- Each `value` is unique in the whole list, not only in its group. Titles can repeat.
- The search looks through the options, not through the titles. A group without a found option is hidden.
- Options outside the groups go before the first group, for example `Select.EmptyValueItem`.
- All groups of a list use the same `--crm-ui-kit-select-group-title-height`: the places of the titles in a stack are counted from it.
- In Chrome before 65 and Safari before 11.1 a stack keeps only the title of the current group in view, as `single` does: these browsers have no `display: contents`.
- To keep the list in place on a click on a title, call `event.preventDefault()` in `onClick` of the title or of the group.
