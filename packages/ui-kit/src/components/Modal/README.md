# `Modal` Component

A standard window: title, text, content and buttons. State, closing, focus and scrolling work as in [`BaseModal`](../BaseModal/README.md).

## Anatomy

```text
Modal.Root                    state, no DOM node
└── Modal.Dialog              window
    ├── Modal.Header          row: the title and the buttons
    │   ├── Modal.HeaderTitle     name of the window, h2
    │   ├── Modal.HeaderActions   buttons, instead of the cross and the footer
    │   └── Modal.CloseCrossButton  cross, closes the window
    ├── Modal.Subheading
    ├── Modal.Description     text, also the description for a screen reader
    ├── Modal.Content         anything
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
import {
  Modal,
  ModalCloseCrossButtonTheme,
  ModalContentTheme,
  ModalDialogMediumTheme,
  ModalFooterActionsTheme,
  ModalFooterTheme,
  ModalHeaderTheme,
  ModalHeaderTitleTheme,
} from '@kommo-crm/crm-react-ui-kit/Modal';

<Modal.Root isOpen={isOpen} onOpenChange={setIsOpen}>
  <Modal.Dialog theme={ModalDialogMediumTheme}>
    <Modal.Header theme={ModalHeaderTheme}>
      <Modal.HeaderTitle theme={ModalHeaderTitleTheme}>
        New task
      </Modal.HeaderTitle>
      <Modal.CloseCrossButton
        theme={ModalCloseCrossButtonTheme}
        aria-label="Close"
      />
    </Modal.Header>

    <Modal.Content theme={ModalContentTheme}>
      <TaskForm />
    </Modal.Content>

    <Modal.Footer theme={ModalFooterTheme}>
      <Modal.FooterActions theme={ModalFooterActionsTheme}>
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

## Buttons

In the header the buttons stand on the right with the main one last, in the footer on the left with the main one first. Buttons that don't fit into a row go to the next line.

## Theming

Every part with styles has a `theme` of its own, named after it: `ModalHeaderTheme` for `Modal.Header`. `Root` and `Close` have no styles and no theme. The theme of `Dialog` is for the overlay, the window, the scrollbar and the spinner, and for the text inside of `Content`.

The themes cover all the styles of the window: colors, borders, spacing, text, states, animation and layout. A missing key makes its property invalid, so a theme of your own starts with a spread of the ready one.

To change one part, give a theme of your own to this part only:

```tsx
import {
  ModalHeaderTitleTheme,
  type ModalHeaderTitleThemeType,
} from '@kommo-crm/crm-react-ui-kit/Modal';

const LargeTitleTheme: ModalHeaderTitleThemeType = {
  ...ModalHeaderTitleTheme,
  '--crm-ui-kit-modal-header-title-font-size': '24px',
};
```

A theme object has to be a constant: a new object on every render creates a new class.

## Sizes

The size of the window is the theme of `Dialog`:

| Theme                    | Width   |
| ------------------------ | ------- |
| `ModalDialogSmallTheme`  | `500px` |
| `ModalDialogMediumTheme` | `760px` |
| `ModalDialogLargeTheme`  | `960px` |

For another width make a theme of your own:

```tsx
import {
  ModalDialogSmallTheme,
  type ModalDialogThemeType,
} from '@kommo-crm/crm-react-ui-kit/Modal';

const RuleModalTheme: ModalDialogThemeType = {
  ...ModalDialogSmallTheme,
  '--crm-ui-kit-base-modal-dialog-width': '696px',
};
```

## Why it works this way

- **`Dialog` and `CloseCrossButton` have keys of `BaseModal`.** These parts are the parts of `BaseModal`, so they take its themes: `--crm-ui-kit-base-modal-dialog-width`. The theme of `Dialog` adds only the font of the text to them.
- **The parts know about their neighbours.** `CloseCrossButton` and `HeaderActions` report themselves to `Root`: the title leaves room for the cross, and `Subheading` stands further from the buttons. The classes appear before the first paint.
- **`CloseCrossButton` stands out of the row.** It is positioned in the corner of the window, so a long title doesn't move it.
