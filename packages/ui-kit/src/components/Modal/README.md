# `Modal` Component

A standard window: title, text, content, media and buttons. State, closing, focus and scrolling work as in [`BaseModal`](../BaseModal/README.md).

## Anatomy

```text
Modal.Root                    state and theme, no DOM node
└── Modal.Dialog              window
    ├── Modal.Header          row: the title and the buttons
    │   ├── Modal.HeaderTitle     name of the window, h2
    │   ├── Modal.HeaderActions   buttons, instead of the cross and the footer
    │   └── Modal.CloseCrossButton  cross, closes the window
    ├── Modal.Subheading
    ├── Modal.Description     text, also the description for a screen reader
    ├── Modal.Content         anything
    ├── Modal.AsideContent    media up to the edges, the left half of the window
    └── Modal.Footer
        └── Modal.FooterActions   buttons, the main one first
            └── Modal.Close       closes the window
```

Only `Root` and `Dialog` are required. A gap belongs to the part below it, so a missing part leaves no empty space.

## Usage

```tsx
import {
  Button,
  ButtonPrimaryTheme,
  ButtonSecondaryTheme,
} from '@kommo-crm/crm-react-ui-kit/Button';
import { Modal, ModalMediumTheme } from '@kommo-crm/crm-react-ui-kit/Modal';

<Modal.Root theme={ModalMediumTheme} isOpen={isOpen} onOpenChange={setIsOpen}>
  <Modal.Dialog>
    <Modal.Header>
      <Modal.HeaderTitle>New task</Modal.HeaderTitle>
      <Modal.CloseCrossButton aria-label="Close" />
    </Modal.Header>

    <Modal.Content>
      <TaskForm />
    </Modal.Content>

    <Modal.Footer>
      <Modal.FooterActions>
        <Button theme={ButtonPrimaryTheme} onClick={handleSave}>
          Save
        </Button>
        <Modal.Close asChild>
          <Button theme={ButtonSecondaryTheme}>Cancel</Button>
        </Modal.Close>
      </Modal.FooterActions>
    </Modal.Footer>
  </Modal.Dialog>
</Modal.Root>;
```

The window, whose data or code is loading, is opened at once: see [Loading](../BaseModal/README.md#loading) in `BaseModal`.

## Media

`Modal.AsideContent` takes the left half of the window up to its edges, the rest of the parts share the right one. Use it with `ModalLargeTheme`.

Put it after `Header` and the text: a screen reader reads the parts in this order. In a window without `Header`, the part right after the media keeps its gap from the top.

## Buttons

In the header the buttons stand on the right, in the footer on the left. Buttons that don't fit into a row go to the next line.

## Sizes

| Theme              | Width   |
| ------------------ | ------- |
| `ModalSmallTheme`  | `500px` |
| `ModalMediumTheme` | `760px` |
| `ModalLargeTheme`  | `960px` |

For another width make a theme of your own:

```tsx
import {
  ModalSmallTheme,
  type ModalThemeType,
} from '@kommo-crm/crm-react-ui-kit/Modal';

const RuleModalTheme: ModalThemeType = {
  ...ModalSmallTheme,
  '--crm-ui-kit-modal-width': '696px',
};
```

## Why it works this way

- **Themes of `BaseModal` don't fit `Modal`.** `Modal` has its own set of keys, and `Root` passes them down to `BaseModal`. The consumer sets one theme and doesn't need to know what the window is made of.
- **`Header` and `Dialog` know about their neighbours.** `CloseCrossButton` and `AsideContent` report themselves to `Root`, and the classes that leave room for them appear before the first paint.
- **`CloseCrossButton` stands out of the row.** It is positioned in the corner of the window, so a long title doesn't move it.
