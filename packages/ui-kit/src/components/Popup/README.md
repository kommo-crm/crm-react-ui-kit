# Popup

Use `Popup` inside the UI kit when a button or field opens a non-modal panel above or below it. The owner supplies the trigger, open state and panel contents. Popup positions the panel and participates in the document's shared dismissal order. A component that already renders its own surface can participate in the same order through `getPageLayers(surface.ownerDocument)`.

## An anchored panel

```tsx
import { useState, type ReactNode } from 'react';

import { Popup } from '@ui-kit/components/Popup';

function Details({
  panelId,
  children,
}: {
  panelId: string;
  children: ReactNode;
}) {
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        ref={setAnchor}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={(event) => {
          if (!event.defaultPrevented) {
            setOpen(!open);
          }
        }}
      >
        Details
      </button>
      <Popup
        id={panelId}
        anchor={anchor}
        isOpen={open}
        onRequestClose={() => setOpen(false)}
        gap={4}
      >
        {children}
      </Popup>
    </>
  );
}
```

The callback ref supplies the actual trigger element. Once `isOpen` is true and `anchor` exists, Popup portals a single div into `anchor.ownerDocument.body`. Its `ref`, children and div attributes reach that surface. The owner supplies its theme, dimensions, stacking style and any role or accessible name required by the interaction. It also handles keyboard opening and initial focus.

| Prop               | Meaning                                                                                                                                                                                             |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `side`             | Preferred side, `bottom` (default) or `top`. Read the resolved side from `data-side` on the panel.                                                                                                  |
| `align`            | `start` (default) or `center`. The panel shifts horizontally to stay in view.                                                                                                                       |
| `gap`              | Distance in CSS pixels from the trigger to the panel edge. When omitted, the panel's computed `scroll-margin-top` sets the gap on either side, with a default of zero.                              |
| `overflowBehavior` | `flip` (default) can switch sides as space changes. `scroll` chooses a side once per opening. If neither fits, it keeps the preferred side and scrolls the clipping ancestors as far as they allow. |

## Nested panels and focus

Each opening registers its trigger and surface in the anchor's document. A panel whose surface contains the trigger becomes its parent. If an initially open child registers first, the registry attaches it when the parent registers. This also works when the child surface is portalled outside the parent. Independent builds share the registry via `Symbol.for('kommo.ui-kit.layer-mvp.v1')` on the document. The first build installs the listeners, so cooperating builds should use the same registry behavior.

- A button in the top panel receives its click. A press that starts inside that panel or on its trigger and ends outside leaves the parent open. If the top opening changes between press and click, the new opening does not inherit the gesture.
- An outside click or an unhandled Escape requests dismissal of **one** layer, the top opening. If a local key handler closes it, the same Escape cannot dismiss the newly exposed layer. The owner receives `onRequestClose('outside' | 'escape')` and can leave it open. A click on a lower layer's trigger reaches its handler with `defaultPrevented` set. Trigger handlers must check that flag before toggling.
- When the owner closes Popup synchronously on Escape, Popup restores focus to its connected trigger unless the owner moved focus elsewhere. Outside clicks keep their normal focus behavior. The owner handles focus after a deferred close, selection or removal of the trigger. Popup allows Tab to leave and leaves page scrolling to the host.

## Surfaces with their own layout

The Storybook guide [Internals / Page layers](../../../../storybook/stories/PageLayers.mdx) shows the registration lifecycle and the Radix integration steps.

Register a component's existing DOM surface directly if it has its own positioning, portal or modal behavior. Keep the registration until the opening ends, including while the owner declines dismissal. Call the returned cleanup on close or unmount. Removing a parent registration also removes its descendants from the registry.

```ts
import { getPageLayers } from '@ui-kit/lib/layers/pageLayers';

useLayoutEffect(() => {
  if (!isOpen || !opener || !surface) return;

  return getPageLayers(surface.ownerDocument).register({
    trigger: opener,
    surface,
    requestClose,
  });
}, [isOpen, opener, surface, requestClose]);
```

Here `opener` and `surface` are DOM elements in the same document. Keep the elements and the `requestClose` callback stable for the lifetime of the opening. Re-registering a parent changes its place in the stack and clears its descendant registrations. The registry dispatches dismissal requests. The component retains its layout, focus and keyboard behavior.

**ContextMenu.** Its Radix content supports side-opening submenus, end alignment, collision boundaries and a configurable portal container. Keep those features when integrating. Register each open menu panel with the trigger for that level. Route Radix Escape and outside interactions through a single dismissal decision, including trigger actions that run on pointer down. Focus moving into a registered child portal must count as staying in the menu. Item selection, hover navigation and arrow keys belong to ContextMenu.

**Modal with Overlay.** CoreModal can register the opener and the dialog element once per opening. Use the dialog as the surface so the backdrop is outside it, even when the backdrop wraps the dialog. Overlay draws the backdrop. Dismissal goes through the modal's registered callback, including any veto. An independent backdrop click handler could close the dialog on the same click that dismissed a child. With a child Popup open, the first Escape goes to the child and can return focus to its field in the dialog. After the child closes, a subsequent Escape goes to the modal.

The modal host owns focus trapping, background isolation, scroll locking and stacking above the backdrop. Its focus scope and pointer access must include registered descendant portals in `body`. Call `getChildPageLayers(dialog)` to find the registered descendants, including panels portalled outside the dialog. Use `subscribe()` if the host needs to update its focus scope when the registry changes. The current registration API requires a DOM opener and infers the parent from that element. A programmatically opened modal with no opener needs an explicit registration policy. An owner that must distinguish a specific backdrop from other outside targets also needs more information than the current `'outside'` reason.

[DatePicker and ColorPicker integration examples](./picker-examples.md) show how two owners use the anchored panel with different focus and theme requirements.
