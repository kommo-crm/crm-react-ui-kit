# `CoreModal` Component

Behaviour of a window without any styles: state, closing, focus, scrolling of the page, mounting and accessibility. All the other windows of the kit are built on it.

Take it when the window looks like none of the ready ones, for example takes the whole screen. For a window in the centre take [`BaseModal`](../BaseModal/README.md), for a panel [`SideModal`](../SideModal/README.md): they have the overlay, the loader and the cross.

## Anatomy

```text
CoreModal.Root                         state, no DOM node
└── CoreModal.Portal                   mounts the window into document.body
    └── CoreModal.Overlay              closes the window on a click
        └── CoreModal.Dialog           role="dialog", layer and focus
            ├── CoreModal.Title        h2, name for a screen reader
            ├── CoreModal.Description  div, description for a screen reader, optional
            └── CoreModal.Close        button, optional
```

`Close` with `asChild` renders the single child instead of its own button.

## Usage

```tsx
import {
  Button,
  ButtonSecondaryTheme,
} from '@kommo-crm/crm-react-ui-kit/Button';
import { CoreModal } from '@kommo-crm/crm-react-ui-kit/CoreModal';

import s from './Report.module.css';

<CoreModal.Root isOpen={isOpen} onOpenChange={setIsOpen}>
  <CoreModal.Portal>
    <CoreModal.Overlay className={s.overlay}>
      <CoreModal.Dialog className={s.dialog}>
        <CoreModal.Title className={s.title}>Report</CoreModal.Title>

        <Report />

        <CoreModal.Close asChild>
          <Button theme={ButtonSecondaryTheme}>Close</Button>
        </CoreModal.Close>
      </CoreModal.Dialog>
    </CoreModal.Overlay>
  </CoreModal.Portal>
</CoreModal.Root>;
```

```css
.overlay {
  position: fixed;
  top: 0;
  right: var(--crm-ui-kit-modal-inset-right, 0px);
  bottom: 0;
  left: var(--crm-ui-kit-modal-inset-left, 0px);
  z-index: var(--crm-ui-kit-modal-z-index, 1000);
  overflow-y: auto;
  overscroll-behavior: contain;
  background-color: var(--crm-ui-kit-palette-modal-overlay-background-color);
}

.dialog {
  box-sizing: border-box;
  min-height: 100%;
  padding: 32px;
  background-color: var(--crm-ui-kit-palette-background-primary);
  outline: none;
}
```

- The page below doesn't scroll while the window is open, so a window higher than the screen needs `overflow` on the overlay or inside of the dialog.
- `Dialog` itself gets the focus on opening, `outline: none` removes the frame around the whole window.
- The variables are the same for all the windows, [the application sets them once](../BaseModal/README.md#theming). `CoreModal` has no styles, so read them in the CSS of your overlay. With the same `z-index` the window opened later lies above.

The window needs a name: `CoreModal.Title`, or `aria-label` on `CoreModal.Dialog`.

State, closing, change of the page, focus and popups inside work as in [`BaseModal`](../BaseModal/README.md#state).

## Animation

`Overlay` and `Dialog` have `data-state="open"` or `data-state="closed"`. Describe the animation in CSS with `animation`:

```css
.overlay {
  animation: show 200ms ease backwards;
}

.overlay[data-state='closed'] {
  animation: hide 200ms ease forwards;
}
```

The window is unmounted when the animations of these two nodes are over. Animations of the content don't delay it. `forwards` keeps the last frame until then, and `backwards` keeps the first one until the animation starts: a busy page starts it a frame later. Without them the window blinks.

The appearance can't be described with `transition`: the window is mounted in the open state at once.

## Loading

`CoreModal` has no `isLoading`: it draws nothing, so it has neither a spinner nor a theme for it. The overlay has to appear right after the click, so open the window at once and draw a loader inside of `Dialog`. If the code of the window itself is loading, wrap it in [`BaseModal.Suspense`](../BaseModal/README.md#loading).

The first time, such a window opens on the overlay of `BaseModal.Suspense`, and React doesn't bring the events of the window to the handlers on `Overlay`. Put them on `Dialog`.

## Why it works this way

- Only a controlled window can stay open after a request to close it, for example to ask about unsaved changes first. An uncontrolled one closes at once.
- The overlay has the attribute `data-crm-ui-kit-modal-overlay`. The code of the page recognises the windows of the kit by it, so it is the same in all of them and changes only in a major version.
- A closing window has `inert` on the overlay: clicks and keys go to what lies below.
