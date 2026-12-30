# Popup

Use `Popup` inside the UI kit when a button or field opens a non-modal panel above or below it. The owner supplies the trigger, open state and panel contents. Popup positions the panel and asks the owner to close it on Escape and on a click outside.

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
        onClick={() => setOpen(!open)}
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

The callback ref supplies the actual trigger element. Once `isOpen` is true and `anchor` exists, Popup portals a single div into `anchor.ownerDocument.body`. Its `ref`, children and div attributes reach that surface. On opening Popup reads the layer of the trigger, that is `z-index` of its outermost positioned ancestor, and rises to it when its own `z-index` is lower: a panel is never under the window it is opened from. The owner supplies its theme, dimensions, own `z-index` and any role or accessible name required by the interaction. It also handles keyboard opening and initial focus.

| Prop               | Meaning                                                                                                                                                                                                                                              |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `side`             | Preferred side, `bottom` (default) or `top`. Read the resolved side from `data-side` on the panel.                                                                                                                                                   |
| `align`            | `start` (default) or `center`. The panel shifts horizontally to stay in view.                                                                                                                                                                        |
| `gap`              | Distance in CSS pixels from the trigger to the panel edge. When omitted, the panel's computed `scroll-margin-top` sets the gap on either side, with a default of zero.                                                                               |
| `overflowBehavior` | `flip` (default) can switch sides as space changes. `scroll` chooses a side once per opening. If neither fits, it keeps the preferred side and scrolls the nearest scrollable ancestor as far as it allows, but never moves the trigger out of view. |

## Dismissal and focus

Popup closes the same way as the list of `Select`. The owner receives `onRequestClose('outside' | 'escape')` and can leave the panel open.

- **Click outside.** `useOnOutsideClick` from `@kommo-crm/react-hooks` passes the click to the panel that opened last, so a click outside two nested panels closes the inner one. A click on the trigger belongs to the trigger. A press that starts inside the panel and ends outside leaves it open. Focus stays with the clicked control.
- **Escape.** The panel handles the key while focus is inside it, including after a click on its plain text. Escape on the trigger does nothing, so move focus into the panel on opening. The panel skips an event with `defaultPrevented` and marks the one it handles, so a control of the panel or a nested panel closes first.
- **Modal around the trigger.** An open panel is a layer of `@kommo-crm/page-layers`, so Escape and a click on the backdrop close the panel first and the modal of the kit stays open.
- **Focus.** When the owner closes Popup synchronously on Escape, focus returns to the connected trigger unless the owner moved it elsewhere. The owner handles focus after a deferred close, selection or removal of the trigger. Popup allows Tab to leave and leaves page scrolling to the host.

Known limitations, the same as in `Select`:

- A click on the `<label>` of the trigger counts as a click outside. The panel closes, and the click that the label passes to the trigger opens it again.
- A held Escape closes nested panels one after another.
- Clicks are tracked in the main document. A panel whose trigger is inside an iframe does not close on a click outside it in that iframe.
