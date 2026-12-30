# `InlineTabs` Component Usage Documentation

A compound component built on top of Radix UI's tabs primitives. `InlineTabs` is a single-row panel of tabs with a fixed height: the tabs that do not fit into the row move to an overflow menu at its end, and the selected tab is marked with a slider under it.

## Table of Contents

- [Overview](#overview)
- [Installation](#installation)
- [Basic Usage](#basic-usage)
- [Component API](#component-api)
- [Overflow](#overflow)
- [Controlled and Uncontrolled Modes](#controlled-and-uncontrolled-modes)
- [Theming](#theming)
- [Keyboard Navigation](#keyboard-navigation)
- [Accessibility](#accessibility)
- [Decisions](#decisions)
- [Notes](#notes)

## Overview

```
InlineTabs.Root
├─ InlineTabs.List
│  ├─ InlineTabs.Tab
│  │  ├─ InlineTabs.TabMenuIcon
│  │  └─ InlineTabs.TabLabel
│  └─ InlineTabs.OverflowButton
└─ InlineTabs.Content
```

- `InlineTabs` (also `InlineTabs.Root`) — the root that stores the selected tab
- `InlineTabs.List` — the row of tabs with the slider
- `InlineTabs.Tab` — a single tab with an optional counter badge
- `InlineTabs.TabLabel` — the text of a tab, truncated with an ellipsis
- `InlineTabs.TabMenuIcon` — an icon of a tab shown only in the overflow menu
- `InlineTabs.OverflowButton` — the button at the end of the row with the menu of the tabs that do not fit
- `InlineTabs.Content` — the panel shown when its tab is selected

`InlineTabs.Tab` and `InlineTabs.Content` are linked by the same `value`.

## Installation

```typescript
import {
  InlineTabs,
  InlineTabsListPrimaryTheme,
  InlineTabsOverflowButtonPrimaryTheme,
  InlineTabsTabLabelTheme,
  InlineTabsTabMenuIconTheme,
  InlineTabsTabPrimaryTheme,
} from '@kommo-crm/crm-react-ui-kit/InlineTabs';
```

## Basic Usage

```tsx
import { useState } from 'react';
import {
  InlineTabs,
  InlineTabsListPrimaryTheme,
  InlineTabsOverflowButtonPrimaryTheme,
  InlineTabsTabLabelTheme,
  InlineTabsTabMenuIconTheme,
  InlineTabsTabPrimaryTheme,
} from '@kommo-crm/crm-react-ui-kit/InlineTabs';
import SettingsIcon from './icons/settings.svg';

function CardTabs(props) {
  const { counts, onSettingsOpen } = props;

  const [tab, setTab] = useState('general');

  const handleChange = (value) => {
    if (value === 'settings') {
      onSettingsOpen();

      return;
    }

    setTab(value);
  };

  return (
    <InlineTabs value={tab} onChange={handleChange}>
      <InlineTabs.List theme={InlineTabsListPrimaryTheme} aria-label="Sections">
        <InlineTabs.Tab
          theme={InlineTabsTabPrimaryTheme}
          value="general"
          counter={counts.general}
        >
          <InlineTabs.TabLabel theme={InlineTabsTabLabelTheme}>
            General
          </InlineTabs.TabLabel>
        </InlineTabs.Tab>
        <InlineTabs.Tab
          theme={InlineTabsTabPrimaryTheme}
          value="team"
          counter={counts.team}
        >
          <InlineTabs.TabLabel theme={InlineTabsTabLabelTheme}>
            Team
          </InlineTabs.TabLabel>
        </InlineTabs.Tab>
        <InlineTabs.Tab theme={InlineTabsTabPrimaryTheme} value="settings">
          <InlineTabs.TabMenuIcon theme={InlineTabsTabMenuIconTheme}>
            <SettingsIcon />
          </InlineTabs.TabMenuIcon>
          <InlineTabs.TabLabel theme={InlineTabsTabLabelTheme}>
            Settings
          </InlineTabs.TabLabel>
        </InlineTabs.Tab>

        <InlineTabs.OverflowButton
          theme={InlineTabsOverflowButtonPrimaryTheme}
          aria-label="More tabs"
        />
      </InlineTabs.List>

      <InlineTabs.Content value="general">General content</InlineTabs.Content>
      <InlineTabs.Content value="team">Team content</InlineTabs.Content>
    </InlineTabs>
  );
}
```

The `settings` tab here is a hybrid tab: it opens a modal instead of switching the panel, so it has no `InlineTabs.Content`, and the selection stays on the current tab. See [Controlled and Uncontrolled Modes](#controlled-and-uncontrolled-modes).

## Component API

### [InlineTabs](./InlineTabs.tsx)

The root component. All other parts must be its descendants. Renders a `div` laid out as a column: the list on top, the panels below.

| Prop           | Type                      | Default | Description                                                                                  |
| -------------- | ------------------------- | ------- | -------------------------------------------------------------------------------------------- |
| `value`        | `string`                  | —       | The selected tab in controlled mode                                                          |
| `defaultValue` | `string`                  | —       | The tab that is selected on the first render in uncontrolled mode                            |
| `onChange`     | `(value: string) => void` | —       | Called when another tab is clicked or activated. Selecting the selected tab does not call it |

`onChange` receives the value directly as a string, not an event object. Radix's `onValueChange` is replaced by `onChange` and is not part of the props.

Tabs are horizontal only: `orientation` is not part of the props. The root has no `theme`: it has no look of its own.

### [InlineTabs.List](./components/List/InlineTabsList.tsx)

The row of tabs. Has the height and the background of its theme and hides everything that does not fit. Renders the slider under the selected tab.

`InlineTabs.Tab` and `InlineTabs.OverflowButton` elements must be direct children of the list; fragments, arrays and conditions are fine. Any other children, a component that wraps a tab included, are rendered as is in their place, but their width is not reserved in the layout, so they can be cut off.

The list needs exactly one `InlineTabs.OverflowButton` and throws an error without it or with two.

| Prop    | Type                      | Default | Description                                    |
| ------- | ------------------------- | ------- | ---------------------------------------------- |
| `theme` | `InlineTabsListThemeType` | —       | **Required.** Object with CSS theme properties |

Takes all `div` props and the ref. Give the list a name with `aria-label`.

### [InlineTabs.Tab](./components/Tab/InlineTabsTab.tsx)

A single tab. Requires a `value` that is unique within the list.

| Prop      | Type                     | Default | Description                                                                                  |
| --------- | ------------------------ | ------- | -------------------------------------------------------------------------------------------- |
| `theme`   | `InlineTabsTabThemeType` | —       | **Required.** Object with CSS theme properties                                               |
| `value`   | `string`                 | —       | **Required.** The value of the tab                                                           |
| `counter` | `number`                 | —       | Number in the badge after the content. No badge without it, at zero or below, `99+` above 99 |

The badge is always red: it stands for errors in the fields of the tab.

Other `div` props (`className`, `title`, `data-*`, `aria-*`, …) and the ref go to the inner element with the tab content, not to the element with the `tab` role.

Focus and keyboard handlers (`onFocus`, `onBlur`, `onKeyDown`, `onKeyUp`, …) are not part of the props: focus is on the element with the `tab` role or on the menu item, which wrap the inner element, so these events never reach it. Handle them on `InlineTabs.List` and check `event.target`: the element with the `tab` role in the panel or the menu item, both with the value of the tab in `data-value`.

The list renders the children of a tab in several places: in the panel, in the overflow menu item and in a hidden measure layer. Each place gets its own instance of the children, so they must keep no state, effects or ids: the menu instance mounts anew every time the tab enters the menu.

The props of a tab go to the panel copy and, except `id`, to the menu copy; the measure copy gets only `className` and `style`. The panel copy stays in the DOM, hidden, while the tab is in the menu, so while the menu is open an attribute such as `data-testid` is found twice: query the menu item within the menu.

### [InlineTabs.TabLabel](./components/TabLabel/InlineTabsTabLabel.tsx)

The text of a tab. Renders a `span` that does not wrap and is truncated with an ellipsis.

The list reserves a width for a tab with its label capped at `--crm-ui-kit-inline-tabs-tab-label-max-width`. When the row has free space, the tabs grow from that width up to their full width, sharing the free space equally. When it has none, the labels stay truncated at the theme width, and the tabs that still do not fit move to the overflow menu.

The width of the list must not depend on its tabs:

- In a flex row give the root `flex: 1`. Without it the root is as wide as the visible tabs, and the hidden ones do not come back when the row grows.
- An element of your own between the root and a flex row or a grid needs `min-width: 0`. Without it the element is as wide as all the tabs, and none of them moves to the menu.

Requires a `theme`: `InlineTabsTabLabelTheme`. Takes all `span` props and the ref.

### [InlineTabs.TabMenuIcon](./components/TabMenuIcon/InlineTabsTabMenuIcon.tsx)

An icon of a tab shown only while the tab is in the overflow menu; in the panel it renders nothing. In the menu item it is rendered where it is placed inside the tab; put it before `InlineTabs.TabLabel` for the standard look. The part is sized by `--crm-ui-kit-inline-tabs-tab-menu-icon-size`, and the icon inside it is stretched to that size.

Requires a `theme`: `InlineTabsTabMenuIconTheme`. Takes all `span` props and the ref.

### [InlineTabs.OverflowButton](./components/OverflowButton/InlineTabsOverflowButton.tsx)

The button with the menu of the hidden tabs. The list always renders it at the end of the row, wherever it is among the children, and only while some tabs are hidden.

| Prop         | Type                                | Default | Description                                                                                                   |
| ------------ | ----------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------- |
| `theme`      | `InlineTabsOverflowButtonThemeType` | —       | **Required.** Object with CSS theme properties of the button and of its menu                                  |
| `aria-label` | `string`                            | —       | **Required.** Name of the button. The number from its badge is added to it: `More tabs` becomes `More tabs 5` |

Takes all `button` props except `children`, and the ref. The ref is `null` while all tabs fit.

### [InlineTabs.Content](./components/Content/Content.tsx)

The panel of a tab. Requires a `value` that matches one `InlineTabs.Tab`. Has no styles of its own, so spacing between the list and the panel is set by the consumer.

## Overflow

- The list measures the tabs and shows as many of them as fit together with the overflow button. The rest move to the menu in the same order
- The overflow button appears only while some tabs are hidden. It shows a badge with the sum of the counters of the hidden tabs
- The menu opens on hover over the overflow button and by Enter, Space or Arrow Down when the button is focused. Selecting an item selects the tab the same way as a click on it
- While a hidden tab is selected, the overflow button has the color of a selected tab and the slider under it, and the item of the tab is marked in the menu
- While the menu is open, the slider is hidden and the button has its normal color, or the hover color under the pointer
- When not even one tab fits, only the overflow button is left
- The split is updated when the list or the tabs change size: on resize, font load, a counter or a label change
- Focus is not lost when the split changes: from a tab that moves to the menu it goes to the overflow button, and from the button or its menu, once all tabs fit, to the last tab

## Controlled and Uncontrolled Modes

In **controlled** mode the parent stores the selected tab: pass `value` and update it in `onChange`.

```tsx
const [tab, setTab] = useState('general');

<InlineTabs value={tab} onChange={setTab}>
  {/* ... */}
</InlineTabs>;
```

A click on a tab never moves the selection by itself: if `onChange` does not update `value`, the selected tab stays the same. This is how hybrid tabs work — tabs that run an action (open a modal, navigate) instead of switching the panel.

In **uncontrolled** mode `InlineTabs` stores the selected tab itself: pass `defaultValue`. `onChange` is optional and only reports the change.

```tsx
<InlineTabs defaultValue="general">{/* ... */}</InlineTabs>
```

## Theming

Every part with a look of its own takes its own `theme`, a set of CSS custom properties:

| Part             | Themes                                                                           | Source                                                                             |
| ---------------- | -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `List`           | `InlineTabsListPrimaryTheme`, `InlineTabsListSecondaryTheme`                     | [`List.themes.ts`](./components/List/List.themes.ts)                               |
| `Tab`            | `InlineTabsTabPrimaryTheme`, `InlineTabsTabSecondaryTheme`                       | [`Tab.themes.ts`](./components/Tab/Tab.themes.ts)                                  |
| `TabLabel`       | `InlineTabsTabLabelTheme`                                                        | [`TabLabel.themes.ts`](./components/TabLabel/TabLabel.themes.ts)                   |
| `TabMenuIcon`    | `InlineTabsTabMenuIconTheme`                                                     | [`TabMenuIcon.themes.ts`](./components/TabMenuIcon/TabMenuIcon.themes.ts)          |
| `OverflowButton` | `InlineTabsOverflowButtonPrimaryTheme`, `InlineTabsOverflowButtonSecondaryTheme` | [`OverflowButton.themes.ts`](./components/OverflowButton/OverflowButton.themes.ts) |

The primary themes are for a colored background, e.g. the card header, the secondary ones for the default page background. The themes work the same in the panel, in the menu and in the measure layer.

```tsx
import {
  InlineTabs,
  InlineTabsTabLabelTheme,
  type InlineTabsTabLabelThemeType,
} from '@kommo-crm/crm-react-ui-kit/InlineTabs';

const WideLabelTheme: InlineTabsTabLabelThemeType = {
  ...InlineTabsTabLabelTheme,
  '--crm-ui-kit-inline-tabs-tab-label-max-width': '120px',
};

<InlineTabs.TabLabel theme={WideLabelTheme}>General</InlineTabs.TabLabel>;
```

The theme object must be a stable reference (a module-level constant or a `useMemo` result) — a new object on every render creates a new generated class each time.

### Tokens

| Token                                                                   | Applies to                                                           |
| ----------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `--crm-ui-kit-inline-tabs-list-background-color`                        | List                                                                 |
| `--crm-ui-kit-inline-tabs-list-height`                                  | List                                                                 |
| `--crm-ui-kit-inline-tabs-list-slider-height`                           | Slider                                                               |
| `--crm-ui-kit-inline-tabs-list-slider-background-color`                 | Slider                                                               |
| `--crm-ui-kit-inline-tabs-tab-color`                                    | Tab in the panel and in the menu                                     |
| `--crm-ui-kit-inline-tabs-tab-hover-color`                              | Tab under the pointer, menu item under the pointer or with the focus |
| `--crm-ui-kit-inline-tabs-tab-selected-color`                           | Selected tab in the panel                                            |
| `--crm-ui-kit-inline-tabs-tab-focus-visible-outline-color`              | Frame of a tab with the keyboard focus                               |
| `--crm-ui-kit-inline-tabs-tab-focus-visible-outline-width`              | Frame of a tab with the keyboard focus                               |
| `--crm-ui-kit-inline-tabs-tab-focus-visible-outline-style`              | Frame of a tab with the keyboard focus                               |
| `--crm-ui-kit-inline-tabs-tab-focus-visible-outline-offset`             | Frame of a tab with the keyboard focus                               |
| `--crm-ui-kit-inline-tabs-tab-padding`                                  | Tab in the panel                                                     |
| `--crm-ui-kit-inline-tabs-tab-font-size`                                | Tab in the panel and in the menu                                     |
| `--crm-ui-kit-inline-tabs-tab-font-weight`                              | Tab in the panel and in the menu                                     |
| `--crm-ui-kit-inline-tabs-tab-line-height`                              | Tab in the panel and in the menu                                     |
| `--crm-ui-kit-inline-tabs-tab-counter-spacing`                          | Distance before the badge of a tab                                   |
| `--crm-ui-kit-inline-tabs-tab-menu-padding`                             | Tab in the menu                                                      |
| `--crm-ui-kit-inline-tabs-tab-menu-selected-color`                      | Selected tab in the menu                                             |
| `--crm-ui-kit-inline-tabs-tab-label-max-width`                          | Width of the label reserved in the layout                            |
| `--crm-ui-kit-inline-tabs-tab-menu-icon-size`                           | `TabMenuIcon`                                                        |
| `--crm-ui-kit-inline-tabs-tab-menu-icon-spacing`                        | Distance after `TabMenuIcon`                                         |
| `--crm-ui-kit-inline-tabs-overflow-button-color`                        | Icon of the button                                                   |
| `--crm-ui-kit-inline-tabs-overflow-button-hover-color`                  | Button under the pointer                                             |
| `--crm-ui-kit-inline-tabs-overflow-button-selected-color`               | Button while a hidden tab is selected and the menu is closed         |
| `--crm-ui-kit-inline-tabs-overflow-button-focus-visible-outline-color`  | Frame of the button with the keyboard focus                          |
| `--crm-ui-kit-inline-tabs-overflow-button-focus-visible-outline-width`  | Frame of the button with the keyboard focus                          |
| `--crm-ui-kit-inline-tabs-overflow-button-focus-visible-outline-style`  | Frame of the button with the keyboard focus                          |
| `--crm-ui-kit-inline-tabs-overflow-button-focus-visible-outline-offset` | Frame of the button with the keyboard focus                          |
| `--crm-ui-kit-inline-tabs-overflow-button-min-width`                    | Button                                                               |
| `--crm-ui-kit-inline-tabs-overflow-button-padding`                      | Button                                                               |
| `--crm-ui-kit-inline-tabs-overflow-button-counter-spacing`              | Distance before the badge of the button                              |
| `--crm-ui-kit-inline-tabs-overflow-button-menu-background-color`        | Menu and its items                                                   |
| `--crm-ui-kit-inline-tabs-overflow-button-menu-max-width`               | Menu                                                                 |
| `--crm-ui-kit-inline-tabs-overflow-button-menu-item-height`             | Menu item                                                            |
| `--crm-ui-kit-inline-tabs-overflow-button-menu-item-separator-color`    | Line between the menu items                                          |

## Keyboard Navigation

- **Tab**: Moves focus to the selected tab, then to the overflow button and the selected panel; while the selected tab is in the overflow menu, to the first visible tab instead
- **Arrow Right/Left**: Moves focus to the next/previous visible tab
- **Home/End**: Moves focus to the first/last visible tab
- **Enter/Space**: Selects the focused tab
- **Enter/Space/Arrow Down** on the overflow button: Opens the menu and focuses its first item; **Arrow Up/Down** moves between the items, **Enter** selects one

## Accessibility

- `InlineTabs.List` has the `tablist` role, each tab the `tab` role, `InlineTabs.Content` the `tabpanel` role
- The selected tab has `aria-selected="true"`; the menu item of a selected hidden tab has `aria-current`
- A hidden tab keeps its element with the `tab` role in the list, so the panel of a selected hidden tab stays labelled by it
- The measure layer is hidden from assistive technologies
- The overflow button gets its accessible name from its `aria-label` followed by the counter of the hidden tabs, if they have counters; the icon is hidden from assistive technologies
- Custom `role` and `aria-*` props of `InlineTabs.Tab` go to the inner element and do not replace the tab semantics

## Decisions

- **The children of a tab are rendered three times.** The panel grows the tabs by CSS and gives a hidden tab no size, so their natural widths come from invisible copies, and the menu is in a portal. One element cannot be in several places, hence the limits on the children of a tab
- **The colors of a tab are on the element around the one with `className`.** The inner element inherits them, so a single class on `InlineTabs.Tab` overrides the color in every state, in the panel and in the menu
- **A missing overflow button is an error even while all tabs fit.** Otherwise the mistake would show only on a narrow screen
- **The focus frame is inside the tab and the overflow button.** The list clips everything that goes beyond it, so the `outline-offset` of the themes is negative

## Notes

- The children of an unselected `InlineTabs.Content` are unmounted, so their local state is lost when switching tabs
- The selected tab and panel have `data-state="active"`, the others `data-state="inactive"`; the menu item of the selected hidden tab has `data-selected`, and so does the overflow button while the slider is under it
- The element with the `tab` role has the value of the tab in `data-value`
