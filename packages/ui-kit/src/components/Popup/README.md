# Internal Popup

DatePicker.Popup and ColorPicker.Content import `Popup` from `@ui-kit/components/Popup` inside the UI kit. Applications use their picker's public API. Each Popup renders one non-modal panel anchored to one trigger.

## Adapter contract

| Prop                              | Type and default                                                      | Behavior                                                                                                                                                                                                                    |
| --------------------------------- | --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `anchor`                          | `HTMLElement \| null`, required                                       | Store the focusable button or input in the picker root using a callback ref. The panel mounts once the anchor is available.                                                                                                 |
| `isOpen`                          | `boolean`, required                                                   | Pass the current open state. The picker root implements `isOpen`, `isDefaultOpen` and `onOpen` and decides whether to accept a close request.                                                                               |
| `onRequestClose`                  | `(reason: 'escape' \| 'outside') => void`, required                   | Called when the topmost panel receives a dismissal request. Passing a new callback on rerender preserves the panel's place in the stack.                                                                                    |
| `side`                            | `'bottom' \| 'top'`, default `'bottom'`                               | Preferred side of the trigger. Read the actual side from `data-side` on the panel.                                                                                                                                          |
| `align`                           | `'start' \| 'center'`, default `'start'`                              | Align the panel with the start edge or center of the trigger. Near a horizontal boundary, the panel shifts into view.                                                                                                       |
| `gap`                             | `number`, in CSS pixels                                               | Distance from the trigger to the nearest edge of the entire panel. If omitted, both sides use the panel's computed `scroll-margin-top`, which defaults to 0.                                                                |
| `overflowBehavior`                | `'flip' \| 'scroll'`, default `'flip'`                                | `flip` recalculates the side on scroll and resize. `scroll` chooses a side once per opening. If neither side fits, it keeps the preferred side and scrolls the clipping ancestors as far as they allow to reveal the panel. |
| `children`, `ref`, div attributes | `ReactNode`, `Ref<HTMLDivElement>`, `ComponentPropsWithoutRef<'div'>` | A single portalled div receives the children, ref, theme class, ID, role, accessible name and event handlers. Popup sets `position: fixed`, `left`, `top` and `data-side`.                                                  |

The portal mounts in `anchor.ownerDocument.body`. The adapter applies the theme class to the panel and keeps it in sync with the picker theme while open. It supplies the panel's dimensions, visual styles and any required `z-index`.

The picker supplies the trigger, preserves the consumer's ref and handlers, and sets `aria-expanded`, `aria-haspopup` and `aria-controls`. Focus can leave the panel, and the page remains scrollable.

## Dismissal and focus

Independent builds in the same document share a registry under `Symbol.for('kommo.ui-kit.layer-mvp.v1')`. The prototype and the DatePicker implementation use the same key and registration format. The first build to create the registry installs its document listeners. Both builds need the current registry to prevent a lower trigger from toggling on the same click and to track a gesture across two openings.

When a panel opens, the registry finds the most recently registered surface containing its trigger and records that layer as its parent. Replacing the trigger in the same document preserves the opening ID and descendant registrations. Removing a parent panel unregisters its descendants. Reopening a panel gives it a new ID.

- **Trigger clicks.** A button inside a child portal receives its click. The topmost panel's trigger handles its own click. Clicking a lower panel's trigger requests dismissal of the topmost panel. The lower trigger receives a click with `defaultPrevented` set. Its toggle handler must respect that flag.
- **Outside clicks.** The registry compares the topmost opening at `pointerdown` and at `click`. If the press started inside the panel or its trigger, or the topmost opening changed, the parent ignores that gesture. A keyboard-generated click is handled independently.
- **Escape.** After local handlers run, only the topmost layer receives the request. The registry skips events with `defaultPrevented`, key repeats and IME composition. If the owner declines the request, both panels stay open and focus stays in place.
- **Focus after dismissal.** If the owner closes the panel in the Escape handler, Popup restores focus to the connected trigger after React commits the update. It preserves focus if the owner has already moved it to another control. If the panel stays open, the Escape request expires. The owner manages focus for any later close, including after asynchronous confirmation. An outside click leaves focus on the clicked control. If the form removes the trigger, the form owner manages focus.
- **Picker interactions.** DatePicker focuses a day on opening, restores focus after selection and allows Tab to leave the panel. ColorPicker manages focus in the HEX field and applies the selected color. An inline Calendar or inline color controls work without Popup.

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

## Verification and CRM acceptance

In the `experiment/dropdown-page-layers` prototype at `0a62209b`, two independent DropdownList builds shared a registry in Chrome. A button in the child portal received its click. Escape and successive outside clicks dismissed one layer at a time. A separate demo covered an owner declining dismissal. These checks ran against the prototypes. The behavioral tests for this PR have not been run.

CRM acceptance requires DatePicker on this Popup, the deal modal registered in the same document registry, and a widget that bundles its own copy of the kit. Open the widget calendar in a deal and press Escape once. The calendar panel and its registration should disappear, focus should return to the date field, and the deal modal should stay open. Reopen the calendar and click the backdrop once. Repeat both dismissals using the host build's calendar. The core modal integration and the Select and Select.Search migrations are tracked separately.
