# `DropdownList` Component

An internal compound component: the box of a dropdown list. `Select.Content` renders it; the package does not export it.

## Anatomy

```tsx
<DropdownList theme={theme} isOpened={isOpened}>
  <DropdownListViewport ref={viewportRef}>
    {options}
    <DropdownListFooter>{footer}</DropdownListFooter>
  </DropdownListViewport>
</DropdownList>
```

- `DropdownList` – the box: the border, the radius, the background and the theme. Its parts stand in a column in the order they are given.
- `DropdownListViewport` – the part that scrolls under the kit `ScrollArea`. `className` goes to the root of the scroll area, `ref` and the rest of the props go to the scrollable viewport.
- `DropdownListHeader`, `DropdownListFooter` – sections that scroll when placed inside the viewport.
- `isRendered` – tells whether React draws a node for some children, so that a part with nothing to show is not rendered at all.

## Decisions

**Radius and clipping.** The shared viewport clips the options and footer to the inner radius of the box. Render popups that must extend beyond it through a portal. Empty sections take no space. Consumer classes can override the corners of a section.

**Scroll bar.** The viewport spans the right padding of the box, so the scroll bar stands at the border. `ScrollArea` does not take the direction of the page: in a right-to-left page the options turn, and the scroll bar stays on the right.
