# `DropdownList` Component

An internal compound component: the box of a dropdown list. `Select.Content` renders it; the package does not export it.

## Anatomy

```tsx
<DropdownList theme={theme} isOpened={isOpened}>
  <DropdownListHeader>{searchField}</DropdownListHeader>
  <DropdownListViewport ref={viewportRef}>{options}</DropdownListViewport>
  <DropdownListFooter>{footer}</DropdownListFooter>
</DropdownList>
```

- `DropdownList` – the box: the border, the radius, the background and the theme. Its parts stand in a column in the order they are given.
- `DropdownListViewport` – the part that scrolls under the kit `ScrollArea`. `className` goes to the root of the scroll area, `ref` and the rest of the props go to the scrollable viewport.
- `DropdownListHeader`, `DropdownListFooter` – parts that do not scroll.
- `isRendered` – tells whether React draws a node for some children, so that a part with nothing to show is not rendered at all.

## Decisions

**Radius by position.** The box does not clip its content: a layer that a part opens has to go beyond the box. So every part rounds its own corners by its place in the column, `:first-child` for the upper ones and `:last-child` for the lower ones, with a radius that is the radius of the box minus its border.

**Empty parts.** A part whose content renders nothing, e.g. a component of the consumer that returns `null`, is hidden by `:empty`, and the options next to it keep their rounded corners. Above the options a sibling selector does it; below them it takes `:has`, and without `:has` in the browser the lower corners stay square.

**Classes of the consumer.** The header and footer check their position and emptiness inside `:where`, so a consumer class can override their corner styles. The scroll area uses sibling selectors for its corners. `Select.Viewport.className` styles the options list inside the scroll area.

**Scroll bar.** The viewport spans the right padding of the box, so the scroll bar stands at the border. `ScrollArea` does not take the direction of the page: in a right-to-left page the options turn, and the scroll bar stays on the right.
