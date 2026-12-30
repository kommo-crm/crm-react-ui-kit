# @kommo-crm/page-layers

Shared layers and scroll lock for everything that opens above the page: windows, menus, lists.

Several builds of the kit, several React roots and code without React may live on one page. The state is kept on `globalThis`, so all of them see the same order: Escape, an outside click and the focus go only to the top layer.

The package has five mechanisms. Each of them is turned on separately:

| Mechanism                                                | Without React | With React                            |
| -------------------------------------------------------- | ------------- | ------------------------------------- |
| Layers: Escape and an outside click go to the top one    | `/LayerStack` | `useDismissableLayer`, `usePageLayer` |
| Lock of the page scroll                                  | `/ScrollLock` | `lockScroll()` in effect              |
| Focus trap                                               | no            | `useFocusScope`                       |
| Siblings: opening one component closes the other at once | `/Siblings`   | `useSiblingClose`                     |
| Change of the page: windows close themselves             | `/PageChange` | `subscribeToPageChange()` in effect   |

The hooks are in `/react`.

## Without React

```ts
import { addLayer } from '@kommo-crm/page-layers/LayerStack';

const layer = addLayer(popup);

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && layer.isTopLayer(event)) {
    closePopup();
  }
});

const closePopup = () => {
  layer.remove();
  popup.remove();
};
```

All layers are equal, they differ only in the place in the stack. A window holds the focus while it is the top layer, so a popup above it needs nothing else.

## Siblings

Siblings are the components opened from the same place: both from the page or both from the same window or menu. Opening one of them closes the other, if both are connected. A sibling doesn't have to be a layer: a tooltip closes the menu next to it, but leaves Escape to the window below.

```ts
import { addSibling } from '@kommo-crm/page-layers/Siblings';

const sibling = addSibling({
  opener: button,
  onSiblingOpen: () => closePopup(),
});

const closePopup = () => {
  sibling.remove();
  popup.remove();
};
```

In React:

```tsx
import { useSiblingClose } from '@kommo-crm/page-layers/react';

useSiblingClose({
  isOpen,
  openerRef: buttonRef,
  onSiblingOpen: onClose,
});
```

A menu that opens on hover needs two more things. While the cursor is on its way to the opened menu, `setHeld(true)` holds its place, and a menu passed on the way waits with `waitForSiblings()`. A component that opens without the wait closes the opened menu at once:

```ts
sibling.setHeld(true);

const cancelWait = waitForSiblings(otherButton, openOtherMenu);
```

The replaced component disappears at once, so the new one has to appear without an animation too. Ask before opening it whether there is anything to replace:

```ts
const isAnimated = !hasSiblings(button);
```

A sibling closed less than 300 ms ago counts too. A tooltip closes as soon as the cursor leaves its button, and the cursor gets to the next button a moment later: without this the menu there would appear with an animation when the cursor moves slowly.

## Change of the page

An application that changes its pages without a reload tells about it once, and every open window of the kit closes itself. The event reaches all copies of the package, so the windows of a widget with a kit of its own close too:

```ts
import { emitPageChange } from '@kommo-crm/page-layers/PageChange';

router.on('change', () => emitPageChange());
```

A component that is not from the kit subscribes to the same event:

```ts
import { subscribeToPageChange } from '@kommo-crm/page-layers/PageChange';

const unsubscribe = subscribeToPageChange(closePopup);
```

## Scroll lock

```ts
import { lockScroll } from '@kommo-crm/page-layers/ScrollLock';

const unlockScroll = lockScroll(overlay);

unlockScroll();
```

The page scrolls again when the last lock is lifted, whichever copy of the package holds it. If other code hides or removes the element, its lock is lifted by itself. Lift the lock at the start of the exit animation.

## With React

```tsx
import {
  useDismissableLayer,
  useFocusScope,
} from '@kommo-crm/page-layers/react';

const [node, setNode] = useState<HTMLElement | null>(null);

const layerProps = useDismissableLayer(node, { isOpen, onDismiss: onClose });
const focusScopeProps = useFocusScope(node, { isOpen });

return createPortal(
  <aside ref={setNode} tabIndex={-1} {...layerProps} {...focusScopeProps}>
    {children}
  </aside>,
  document.body
);
```

Keep the element mounted while its exit animation plays, and pass `isOpen: false` from the start of it. The layer below gets the keys and the focus at once. Without React call `layer.remove()` at the start of the animation.

A popup that already handles Escape, an outside click and the focus by itself only has to take a place in the stack. Then what lies below doesn't react while the popup is open:

```tsx
import { usePageLayer } from '@kommo-crm/page-layers/react';

usePageLayer({ ref: popupRef, isOpen });
```

## Rules

- **Pass the native event to `isTopLayer(event)`.** The top layer is remembered when the event starts. A layer above may already be closed by the same key press, and without the event the one below would close too.
- **Give `tabIndex={0}` to a scroll container without buttons and fields.** Otherwise the focus trap never stops on it, and it can't be scrolled with the keyboard.
- **The format of the shared state is only extended with optional fields.** Different versions of the package work on one page at the same time.
- **Install an exact version.** An update is a deliberate step in every application.
