# `Tooltip` Component Usage Documentation

A short hint shown next to an element on hover, keyboard focus or tap. Built on top of Radix UI's tooltip primitives, with an inverse (dark) surface and touch support.

## Table of Contents

- [Overview](#overview)
- [Installation](#installation)
- [Basic Usage](#basic-usage)
- [Component API](#component-api)
- [Behavior](#behavior)
- [Layer](#layer)
- [Content](#content)
- [Theming](#theming)
- [Accessibility](#accessibility)
- [Examples](#examples)
- [When Not to Use](#when-not-to-use)

## Overview

- **Opens without delay** on hover and on keyboard focus; closes when the pointer leaves, on blur, on `Escape`, on a click on the trigger or outside, and on scroll.
- **Hoverable content**: the pointer can move from the trigger to the tooltip, and it stays open.
- **Four sides**: above the trigger by default, `side` sets another one. The tooltip is centered on the trigger, 2 px away. When there is no room, it opens on the opposite side, never on a neighbouring one. Near an edge it shifts to fit, and the arrow stays at the trigger.
- **One at a time**: opening a tooltip closes any other open one.
- **Touch**: the first tap shows the tooltip, the second tap activates the trigger.
- **Topmost layer**: the tooltip is visible over menus, modals and panels.
- **Inverse surface**: the content is dark in the default appearance and light in the alternative one.

## Installation

```tsx
import {
  Tooltip,
  TooltipArrowTheme,
  TooltipContentTheme,
} from '@kommo-crm/crm-react-ui-kit/Tooltip';
```

## Basic Usage

```tsx
import {
  Tooltip,
  TooltipArrowTheme,
  TooltipContentTheme,
} from '@kommo-crm/crm-react-ui-kit/Tooltip';
import { Button, ButtonNeutralTheme } from '@kommo-crm/crm-react-ui-kit/Button';

function Example() {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <Button theme={ButtonNeutralTheme}>Save</Button>
      </Tooltip.Trigger>

      <Tooltip.Portal>
        <Tooltip.Content theme={TooltipContentTheme}>
          Saves the draft without publishing it
          <Tooltip.Arrow theme={TooltipArrowTheme} />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
```

`Tooltip` is a compound component: `Tooltip.Root` → `Tooltip.Trigger` + `Tooltip.Portal` → `Tooltip.Content` → `Tooltip.Arrow`. `Tooltip.Content` is not portalled by itself — wrap it in `Tooltip.Portal`.

## Component API

`Tooltip.Content` and `Tooltip.Arrow` have a look and take a required `theme` each. The other parts have none: the trigger looks as its child does, the root and the portal render no element.

### [Tooltip.Root](./Tooltip.tsx)

Renders no element.

| Prop            | Type                        | Default | Description                                                                            |
| --------------- | --------------------------- | ------- | -------------------------------------------------------------------------------------- |
| `children`      | `ReactNode`                 | —       | `Tooltip.Trigger` and `Tooltip.Portal`.                                                |
| `isOpen`        | `boolean`                   | —       | Controlled open state.                                                                 |
| `isDefaultOpen` | `boolean`                   | `false` | Initial open state in uncontrolled mode.                                               |
| `onOpenChange`  | `(isOpen: boolean) => void` | —       | Called when the tooltip opens or closes, also when `isDisabled` closes it.             |
| `isDisabled`    | `boolean`                   | `false` | Keeps the tooltip closed and closes an open one. Does not block a controlled `isOpen`. |

In controlled mode `onOpenChange` reports what the tooltip asks for, and `isOpen` decides. `onOpenChange(false)` comes when the pointer or the focus leaves the trigger, on a click on the trigger or outside, on `Escape`, on scroll and when another tooltip opens.

### [Tooltip.Trigger](./components/Trigger/TooltipTrigger.tsx)

Renders a `<button>` and takes its props.

| Prop      | Type      | Default                      | Description                                               |
| --------- | --------- | ---------------------------- | --------------------------------------------------------- |
| `asChild` | `boolean` | `false`                      | Renders the single child element instead of a `<button>`. |
| `type`    | `string`  | `'button'` without `asChild` | `type` of the rendered `<button>`.                        |

- **Prefer `asChild`.** Without it the trigger is a native `<button>` with the browser's button styles.
- Without `asChild` the trigger gets `type="button"`, so it does not submit a surrounding form. With `asChild` only the `type` you pass is applied: on an anchor `type` is a MIME type.
- The `asChild` child must accept a `ref` and spread event props onto a DOM element.

### [Tooltip.Portal](./components/Portal/TooltipPortal.tsx)

| Prop        | Type                  | Default         | Description                          |
| ----------- | --------------------- | --------------- | ------------------------------------ |
| `children`  | `ReactNode`           | —               | `Tooltip.Content`.                   |
| `container` | `HTMLElement \| null` | `document.body` | Element the tooltip is mounted into. |

### [Tooltip.Content](./components/Content/TooltipContent.tsx)

Renders a `<div>`, which receives `className`, `ref` and the other `div` attributes.

| Prop                | Type                                        | Default  | Description                                                                               |
| ------------------- | ------------------------------------------- | -------- | ----------------------------------------------------------------------------------------- |
| `theme`             | `TooltipContentThemeType`                   | —        | Object with CSS theme properties. Required.                                               |
| `side`              | `'top' \| 'right' \| 'bottom' \| 'left'`    | `'top'`  | Side of the trigger the tooltip opens on. The opposite one is used when there is no room. |
| `children`          | `ReactNode`                                 | —        | Text of the tooltip and `Tooltip.Arrow`. Required.                                        |
| `collisionBoundary` | `Element \| Array<Element \| null> \| null` | viewport | Area the tooltip stays inside.                                                            |
| `asChild`           | `boolean`                                   | `false`  | Renders the single child element instead of its own `div`.                                |

Screen readers read `aria-label` instead of the content. The alignment and the distance to the trigger are fixed by design, so their Radix props are not available.

### [Tooltip.Arrow](./components/Arrow/TooltipArrow.tsx)

Place it inside `Tooltip.Content`. The arrow is optional.

| Prop              | Type                    | Default | Description                                              |
| ----------------- | ----------------------- | ------- | -------------------------------------------------------- |
| `theme`           | `TooltipArrowThemeType` | —       | Object with CSS theme properties. Required.              |
| `borderClassName` | `string`                | —       | Class of the arrow border. `className` goes to the fill. |

The arrow is two `<svg>` elements, 12×5: the fill lies over the border. `className` and `ref` go to the fill, the other `svg` attributes go to both.

## Behavior

### Uncontrolled and controlled

By default the tooltip manages its own state. Pass `isOpen` to control it:

```tsx
const [isOpen, setIsOpen] = useState(false);

<Tooltip.Root isOpen={isOpen} onOpenChange={setIsOpen}>
  …
</Tooltip.Root>;
```

A controlled tooltip that ignores `onOpenChange` stays as the `isOpen` prop says — use it for hints the code shows, e.g. "Copied" after a click (see [Examples](#examples)).

### Disabled

`isDisabled` keeps the tooltip closed on hover, focus and tap. An open tooltip closes, and `onOpenChange(false)` is called once. Nothing is called when the tooltip is already closed. A controlled tooltip stays as `isOpen` says.

After `isDisabled` is removed, the tooltip stays closed until the next hover, focus or tap, even with the pointer still on the trigger.

### Touch

Radix does not open tooltips on touch. `Tooltip.Trigger` adds it:

| Tap    | Result                                                                                         |
| ------ | ---------------------------------------------------------------------------------------------- |
| First  | The tooltip opens. The trigger's `onClick`, form submit and link navigation do **not** happen. |
| Second | The tooltip closes and the click goes through as usual.                                        |

- A tap on the content keeps the tooltip open; a tap outside closes it.
- A tap on another trigger closes the open tooltip.
- A **controlled** (`isOpen`) or **disabled** tooltip does not take the tap — it goes straight to the trigger.
- A touch cancelled by scrolling does not count as a tap.
- Requires the Pointer Events API.

### Disabled trigger

A natively `disabled` `<button>` receives no pointer events, so a tooltip on it never opens. For the kit `Button`, pass `isClickableWhileDisabled` along with `isDisabled`: the button looks disabled but keeps the events, so it can be the trigger itself:

```tsx
<Tooltip.Root>
  <Tooltip.Trigger asChild>
    <Button theme={ButtonNeutralTheme} isDisabled isClickableWhileDisabled>
      Publish
    </Button>
  </Tooltip.Trigger>
  …
</Tooltip.Root>
```

`onClick` still fires on such a button — do not perform the action while it is disabled.

For other natively disabled elements, make the trigger a wrapper:

```tsx
<Tooltip.Root>
  <Tooltip.Trigger asChild>
    <span>
      <input type="checkbox" disabled />
    </span>
  </Tooltip.Trigger>
  …
</Tooltip.Root>
```

### Inside other components

- `Escape` inside a modal closes the tooltip only, the next `Escape` closes the modal. A click on the tooltip closes neither.
- In a `ContextMenu`, put the tooltip on an element inside the item, not on `ContextMenu.Item` itself: the item cancels the pointer event the tooltip opens on. See [Item of a context menu](#item-of-a-context-menu).

## Layer

The tooltip opens on the highest layer of a browser, `2147483647`, so it is visible over menus, modals and panels without `container` or a theme of your own. It is safe while the tooltip lives only as long as its trigger is hovered or focused.

A tooltip that stays until the user presses a button would remain over the modals opened later. Lower its layer in the theme, see [Tooltip that stays open](#tooltip-that-stays-open).

## Content

- **Text only.** The tooltip sets its size, line height and color and needs no wrapper. Do not wrap the text in `Text`: its theme sets its own color and breaks contrast on the inverse surface.
- **Width** is limited to 240 px of text. Longer text and long words wrap.
- **A link inside** works with the mouse, but the keyboard focus does not reach it. Repeat an important link on the page, see [Link repeated on the page](#link-repeated-on-the-page).

### Inverse surface

`Tooltip.Content` renders with `data-crm-ui-kit-surface="inverse"`. Inside an element with this attribute the global `theme.css` swaps the link palette tokens to their inverse values, so a `Link` with a palette theme, such as `LinkPrimaryTheme`, stays readable.

## Theming

Each part reads only the variables of its own theme. To change a value, spread the theme of the part into a constant outside the component:

```tsx
import {
  TooltipContentTheme,
  type TooltipContentThemeType,
} from '@kommo-crm/crm-react-ui-kit/Tooltip';

const LargeTextTooltipContentTheme: TooltipContentThemeType = {
  ...TooltipContentTheme,
  '--crm-ui-kit-tooltip-content-font-size': '15px',
  '--crm-ui-kit-tooltip-content-line-height': '20px',
};

<Tooltip.Content theme={LargeTextTooltipContentTheme}>…</Tooltip.Content>;
```

### TooltipContentTheme

| Variable                                        | Default                                                              |
| ----------------------------------------------- | -------------------------------------------------------------------- |
| `--crm-ui-kit-tooltip-content-background-color` | `var(--crm-ui-kit-palette-background-secondary-inverse)`             |
| `--crm-ui-kit-tooltip-content-color`            | `var(--crm-ui-kit-palette-text-primary-inverse)`                     |
| `--crm-ui-kit-tooltip-content-border-color`     | `var(--crm-ui-kit-palette-background-secondary-inverse)`             |
| `--crm-ui-kit-tooltip-content-box-shadow`       | `var(--crm-ui-kit-palette-tooltip-box-shadow)`                       |
| `--crm-ui-kit-tooltip-content-border-radius`    | `4px`                                                                |
| `--crm-ui-kit-tooltip-content-padding`          | `8px`                                                                |
| `--crm-ui-kit-tooltip-content-max-width`        | `240px`, the width of the text: the padding and the border are added |
| `--crm-ui-kit-tooltip-content-font-size`        | `13px`                                                               |
| `--crm-ui-kit-tooltip-content-line-height`      | `15px`                                                               |
| `--crm-ui-kit-tooltip-content-font-weight`      | `400`                                                                |
| `--crm-ui-kit-tooltip-content-z-index`          | `2147483647`, see [Layer](#layer)                                    |

### TooltipArrowTheme

| Variable                                 | Default                                                  |
| ---------------------------------------- | -------------------------------------------------------- |
| `--crm-ui-kit-tooltip-arrow-fill`        | `var(--crm-ui-kit-palette-background-secondary-inverse)` |
| `--crm-ui-kit-tooltip-arrow-border-fill` | `var(--crm-ui-kit-palette-background-secondary-inverse)` |

Change the background of the content and the fill of the arrow together: they are two themes of one shape.

## Accessibility

- The trigger gets `aria-describedby` pointing to the content while the tooltip is open.
- Radix renders a visually hidden copy of the content with `role="tooltip"` for screen readers; pass `aria-label` to `Tooltip.Content` when the visible content reads poorly (icons, markup).
- The tooltip opens on keyboard focus and closes on `Escape`. The focus never moves into the content.
- Do not put essential information or the only way to perform an action into a tooltip: it is not available until the user hovers, focuses or taps the trigger.

## Examples

### Icon with a hint

```tsx
<Tooltip.Root>
  <Tooltip.Trigger asChild>
    <span className={s.hintIcon}>
      <HelpIcon />
    </span>
  </Tooltip.Trigger>

  <Tooltip.Portal>
    <Tooltip.Content theme={TooltipContentTheme}>
      The limit resets on the first day of the month
      <Tooltip.Arrow theme={TooltipArrowTheme} />
    </Tooltip.Content>
  </Tooltip.Portal>
</Tooltip.Root>
```

### "Copied" after a click

```tsx
function CopyButton({ value }) {
  const [isCopied, setIsCopied] = useState(false);

  const handleClick = async () => {
    await navigator.clipboard.writeText(value);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 1500);
  };

  return (
    <Tooltip.Root isOpen={isCopied}>
      <Tooltip.Trigger asChild>
        <Button theme={ButtonNeutralTheme} onClick={handleClick}>
          Copy
        </Button>
      </Tooltip.Trigger>

      <Tooltip.Portal>
        <Tooltip.Content theme={TooltipContentTheme}>
          Copied
          <Tooltip.Arrow theme={TooltipArrowTheme} />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
```

The tooltip is controlled, so hover does not open it and a tap copies right away.

### Item of a context menu

```tsx
<ContextMenu.Item>
  <Tooltip.Root>
    <Tooltip.Trigger asChild>
      <span>Archive</span>
    </Tooltip.Trigger>

    <Tooltip.Portal>
      <Tooltip.Content theme={TooltipContentTheme} side="right">
        The lead stays in reports
        <Tooltip.Arrow theme={TooltipArrowTheme} />
      </Tooltip.Content>
    </Tooltip.Portal>
  </Tooltip.Root>
</ContextMenu.Item>
```

### Tooltip that stays open

```tsx
const PersistentTooltipContentTheme: TooltipContentThemeType = {
  ...TooltipContentTheme,
  '--crm-ui-kit-tooltip-content-z-index': '999',
};

function FilterHint() {
  const [isSeen, setIsSeen] = useState(false);

  return (
    <Tooltip.Root isOpen={!isSeen}>
      <Tooltip.Trigger asChild>
        <Button theme={ButtonNeutralTheme} onClick={() => setIsSeen(true)}>
          Filter
        </Button>
      </Tooltip.Trigger>

      <Tooltip.Portal>
        <Tooltip.Content theme={PersistentTooltipContentTheme}>
          Leads can now be filtered by tag
          <Tooltip.Arrow theme={TooltipArrowTheme} />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
```

The modals opened later cover this tooltip.

### Link repeated on the page

```tsx
<Tooltip.Root>
  <Tooltip.Trigger asChild>
    <Button theme={ButtonNeutralTheme}>Connect</Button>
  </Tooltip.Trigger>

  <Tooltip.Portal>
    <Tooltip.Content theme={TooltipContentTheme}>
      Messages are sent through the official API.{' '}
      <Link theme={LinkPrimaryTheme} href="/help/api">
        Learn more
      </Link>
      <Tooltip.Arrow theme={TooltipArrowTheme} />
    </Tooltip.Content>
  </Tooltip.Portal>
</Tooltip.Root>

<Link theme={LinkPrimaryTheme} href="/help/api">
  About the official API
</Link>
```

Keyboard users open the link next to the button.

### Inside a scrollable area

The tooltip stays inside the viewport. Pass `collisionBoundary` to keep it inside a smaller area:

```tsx
<Tooltip.Content theme={TooltipContentTheme} collisionBoundary={panelElement}>
  …
</Tooltip.Content>
```

## When Not to Use

A tooltip is a non-interactive hint. Use a popover-like component instead when the content:

- has buttons, forms or other actions (e.g. "Got it", "Delete");
- opens on click;
- needs a bigger width or its own layout.
