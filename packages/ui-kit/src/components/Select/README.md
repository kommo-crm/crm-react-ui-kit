# `Select` Component

A compound component that picks one option from a list. The list opens in a box under the button, or above it when there is no room below.

## Anatomy

```tsx
import { useState } from 'react';
import {
  Select,
  type SelectItem,
  SelectRootTheme,
  SelectListTheme,
  SelectItemTheme,
  SelectArrowTheme,
  SelectButtonLightTheme,
} from '@kommo-crm/crm-react-ui-kit/Select';

function PeriodSelect({ items }: { items: SelectItem[] }) {
  const [isOpen, setIsOpen] = useState(false);
  const [value, setValue] = useState<SelectItem>();

  return (
    <Select
      theme={SelectRootTheme}
      value={value}
      onChange={setValue}
      isOpen={isOpen}
      onOpenChange={setIsOpen}
    >
      <Select.Button theme={SelectButtonLightTheme}>
        <Select.Value placeholder="Choose a period" />
        <Select.Arrow theme={SelectArrowTheme} />
      </Select.Button>
      <Select.Content theme={SelectListTheme}>
        <Select.Viewport>
          {items.map((item, index) => (
            <Select.Item
              key={item.value}
              theme={SelectItemTheme}
              item={item}
              index={index}
            />
          ))}
        </Select.Viewport>
        <Select.Footer>
          <button type="button" onClick={() => setIsOpen(false)}>
            Done
          </button>
        </Select.Footer>
      </Select.Content>
    </Select>
  );
}
```

- `Select` – the root: the value, the open state and the theme.
- `Select.Button`, `Select.Value`, `Select.Arrow` – the button that opens the list and shows the value.
- `Select.Content` – the list box: the border, the theme, the placement and the portal. Its children are its parts, shown from top to bottom in the order they are given.
- `Select.Viewport` – the options under a scroll bar. Every direct child is an option and has the prop `item`.
- `Select.Footer` – a part under or above the options that scrolls with the options. It may be wrapped in a component of the consumer.
- `Select.Item` – one option.
- `Select.List` – the list box with the options only, with the props of version 1.25. It is `Select.Content` with one `Select.Viewport` inside, and it throws inside `Select.Content`.

`Select.Viewport` and `Select.Footer` throw outside a `Select.Content` of their own Select. A Select in the footer of another one starts its own parts, so they never reach the box of the outer Select.

## Controlling the list

Pass `isOpen` and `onOpenChange` together to keep the list state in the parent. The trigger requests a toggle. Escape, outside clicks, leaving a focusable footer and selecting an option request a close. The list follows the next `isOpen` prop. The footer can close it directly with the same state setter. Updating the prop does not itself call `onOpenChange`. The selected value is controlled separately with `value` and `onChange`.

## Decisions

**Placement.** The box opens below the button. It opens above only when it fits above and not below; a box that fits on neither side opens below, and the page or the parent scrolls to its end. `avoidCollisions={false}` keeps it below. The side is chosen by `@floating-ui/react-dom`, but the position below stays with CSS, so the `top` of a consumer class still works. Above, the box gets an inline `top: auto` and a `bottom` that mirrors that `top` around the button: a theme variable cannot describe a position that depends on the class of the consumer.

**Outside click.** A click counts as inside when its press starts in the box or the click lands in it, a layer that a part renders through a portal included. A click outside a Select in the footer closes the inner list only, and the outer one closes on the next click. Lists that do not lie one in another close together.

**Focus.** On open the focus goes to the options, unless a part of the box took it first. When the box holds focusable content besides the options, the focus that leaves the box closes the list and stays where it went: the button does not take it back. Without such content Tab leaves the list open, as in version 1.25. A press in the box that would leave the focus on `body` (Safari does not focus buttons on click) gives it back to the pressed element or to the element that held it.

**Keys.** Escape from any part closes the list once and gives the focus to the button, unless the event is `defaultPrevented`. It is marked as handled, so a Select in the footer closes first and the outer one on the next Escape. A part passes the arrows and Enter to the options; Space and Escape stay with it. Keys that finish an IME composition do not reach the options.

**Height.** The `--crm-ui-kit-list-max-height` limit of the list theme applies to the whole box. Scroll to reach the footer after the final option, including when the footer itself is taller than the limit.

**Scroll bar.** The options and footer share one `ScrollArea`. The search field stays above it. It does not take the direction of the page, so in a right-to-left page the scroll bar stays on the right.

## Search

Place the field above the viewport. Use the same Select package entry point for its parts and themes.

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

Place `Select.EmptyValueItem` directly inside the viewport to offer a selectable empty value. It accepts the same item, theme and children as `Select.Item`. An applied non-empty query hides it even in server mode. `Select.Empty` displays a message when there are zero visible options.
