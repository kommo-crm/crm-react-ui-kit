# Picker integration examples

Both adapters use the internal [Popup contract](./README.md).

## DatePicker.Popup

In the existing adapter, `useDatePicker('DatePicker.Popup')` provides `popup` and `themeClass`. Forward the public ref to the panel together with `popup.surface`. Destructure `id`, `children` and `className` before spreading the remaining div attributes.

```tsx
import { Popup as AnchoredPopup } from '@ui-kit/components/Popup';

const panelRef = useMemo(
  () => mergeRefs<HTMLDivElement>(popup.surface, ref),
  [popup.surface, ref]
);

return (
  <AnchoredPopup
    role="dialog"
    aria-label="Calendar"
    {...props}
    id={id ?? popup.defaultId}
    ref={panelRef}
    anchor={popup.anchor}
    isOpen={popup.open}
    onRequestClose={() => popup.request(false)}
    overflowBehavior="scroll"
    className={cx(s.popup, themeClass, className)}
  >
    <InDatePickerPopup.Provider value>{children}</InDatePickerPopup.Provider>
  </AnchoredPopup>
);
```

Keep the `popup.setId(id ?? popup.defaultId)` registration effect and its cleanup, the Trigger's ARIA relationship, the `InDatePickerPopup` provider and the panel CSS. The panel's `scroll-margin-top: var(--crm-ui-kit-date-picker-calendar-offset)` supplies the theme's 2 px gap. The calendar tries bottom/start, then top/start. If neither fits, it opens below and scrolls into view.

On `feature/date-picker`, replace the direct Portal, the adapter's registration with `lib/layers/pageLayers` and the local `components/DatePicker/components/Popup/usePopupPosition.ts`. Use the shared registry and the Floating UI dependency from the Popup branch. Keep open state, Tab handling and day focus in `usePickerPopup.ts`. The adapter calls `request(false)` for dismissal because Popup restores focus on Escape. Day selection still calls `request(false, true)`. Verify both focus paths and the theme gap when integrating.

## ColorPicker.Trigger and ColorPicker.Content

The ColorPicker root supplies `anchor` and `setAnchor`, `open` and `requestOpen`, the theme class and a stable `panelId`. The root's `requestOpen` handles controlled or internal state and calls the public `onOpen(next)` callback. Trigger accepts one focusable child. The `Slot` from `@radix-ui/react-slot` composes the child's ref and handlers with those supplied by Trigger. If Trigger exposes a ref, combine it with `setAnchor` using `mergeRefs`.

```tsx
<Slot
  ref={setAnchor}
  aria-haspopup="dialog"
  aria-expanded={open}
  aria-controls={open ? panelId : undefined}
  onKeyDown={(event) => {
    if (
      !open &&
      !event.defaultPrevented &&
      event.altKey &&
      event.key === 'ArrowDown'
    ) {
      event.preventDefault();
      requestOpen(true);
    }
  }}
  onClick={(event) => {
    if (!event.defaultPrevented) {
      const isEditing = event.currentTarget.matches(':read-write');
      if (!open || !isEditing) {
        requestOpen(!open);
      }
    }
  }}
>
  {children}
</Slot>
```

Content passes the entire panel surface to Popup.

```tsx
<Popup
  anchor={anchor}
  isOpen={open}
  onRequestClose={() => requestOpen(false)}
  side={side}
  align={align ?? 'center'}
  gap={0}
  role="dialog"
  aria-label="Color picker"
  id={panelId}
  className={cx(s.content, themeClass)}
>
  <span aria-hidden="true" className={s.arrow} />
  <div className={s.body}>
    {before}
    {children}
    {after}
  </div>
</Popup>
```

Enter and Space activate a native button trigger. For an editable field, this example uses Alt+Arrow Down so typing and the form's Enter handling still work. ColorPicker moves focus to the HEX field on keyboard opening. It owns the selected color, the draft value and the body styles.

The theme reserves a 12 px strip inside the measured panel for the 10 px arrow and the 2 px gap between its tip and the trigger. The example therefore passes `gap={0}`. Place the strip at the top for `[data-side="bottom"]` and at the bottom for `[data-side="top"]`. Center the arrow on the body even with `align="start"`. The surface contains the arrow, body, slots and controls, so a click on a control counts as an inside click.
