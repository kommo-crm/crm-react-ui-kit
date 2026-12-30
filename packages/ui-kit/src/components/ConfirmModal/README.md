# `ConfirmModal` Component

Asks whether to run an action. State, closing and focus work as in [`BaseModal`](../BaseModal/README.md), the parts have the same props as in [`Modal`](../Modal/README.md).

## Anatomy

```text
ConfirmModal.Root
└── ConfirmModal.Dialog
    ├── ConfirmModal.Header
    │   ├── ConfirmModal.Title             question
    │   └── ConfirmModal.CrossCloseButton  cross
    ├── ConfirmModal.Description           consequences, optional
    └── ConfirmModal.Footer
        └── ConfirmModal.FooterActions     buttons, the main one first
            └── ConfirmModal.Close         wraps the cancel button
```

## Usage

With props it is a ready window:

```tsx
import { ConfirmModal } from '@kommo-crm/crm-react-ui-kit/ConfirmModal';

<ConfirmModal
  isOpen={isOpen}
  onOpenChange={setIsOpen}
  title="Delete the pipeline?"
  description="All 24 leads will move to the archive."
  acceptText="Delete"
  cancelText="Cancel"
  closeLabel="Close"
  isDanger
  onAccept={() => deletePipeline(id)}
/>;
```

- While the promise of `onAccept` is pending, the main button shows a loader. The window can still be closed: the action goes on, but its result no longer changes the window.
- The window closes with the reason `accept` when the action is done. If the action gives `false` or fails, the window stays open, so the user can try again. The error is not caught.
- Enter presses the main button while the focus is on the window itself. The Enter that opened the window doesn't count until it is released.

The same window opens without JSX by [`showModal()`](../BaseModal/README.md#without-jsx):

```ts
import { showModal } from '@kommo-crm/crm-react-ui-kit/BaseModal';
import { ConfirmModal } from '@kommo-crm/crm-react-ui-kit/ConfirmModal';

showModal(ConfirmModal, {
  title: 'Delete the pipeline?',
  acceptText: 'Delete',
  cancelText: 'Cancel',
  closeLabel: 'Close',
  onAccept: () => deletePipeline(id),
});
```

## Parts

A window with another content is built from the parts. They have neither `onAccept` nor Enter:

```tsx
import {
  Button,
  ButtonDangerPrimaryTheme,
  ButtonSecondaryTheme,
} from '@kommo-crm/crm-react-ui-kit/Button';
import {
  ConfirmModal,
  ConfirmModalCrossCloseButtonTheme,
  ConfirmModalDescriptionTheme,
  ConfirmModalDialogTheme,
  ConfirmModalFooterActionsTheme,
  ConfirmModalFooterTheme,
  ConfirmModalHeaderTheme,
  ConfirmModalTitleTheme,
} from '@kommo-crm/crm-react-ui-kit/ConfirmModal';

<ConfirmModal.Root isOpen={isOpen} onOpenChange={setIsOpen}>
  <ConfirmModal.Dialog theme={ConfirmModalDialogTheme}>
    <ConfirmModal.Header theme={ConfirmModalHeaderTheme}>
      <ConfirmModal.Title theme={ConfirmModalTitleTheme}>
        Delete the pipeline?
      </ConfirmModal.Title>
      <ConfirmModal.CrossCloseButton
        theme={ConfirmModalCrossCloseButtonTheme}
        aria-label="Close"
      />
    </ConfirmModal.Header>

    <ConfirmModal.Description theme={ConfirmModalDescriptionTheme}>
      All 24 leads will move to the archive.
    </ConfirmModal.Description>

    <ConfirmModal.Footer theme={ConfirmModalFooterTheme}>
      <ConfirmModal.FooterActions theme={ConfirmModalFooterActionsTheme}>
        <Button
          theme={ButtonDangerPrimaryTheme}
          isLoading={isDeleting}
          onClick={handleDelete}
        >
          Delete
        </Button>
        <ConfirmModal.Close asChild>
          <Button theme={ButtonSecondaryTheme}>Cancel</Button>
        </ConfirmModal.Close>
      </ConfirmModal.FooterActions>
    </ConfirmModal.Footer>
  </ConfirmModal.Dialog>
</ConfirmModal.Root>;
```

Take `ButtonDangerPrimaryTheme` for deletion and other actions that can't be undone, `ButtonPrimaryTheme` for the rest.

## Why it works this way

- **In a window built from the parts the main button doesn't close it.** The action may take time or fail, so the consumer closes the window when it is done.
- **On opening, the focus goes to the window, not to a button.** The held Enter that opened the window doesn't confirm the action, and a screen reader starts with the question.
- **The role is `alertdialog`.** A screen reader reads the question and the consequences right away.
- **There is no `Content`.** A window with anything besides a text, for example a checkbox, is a [`Modal`](../Modal/README.md).
