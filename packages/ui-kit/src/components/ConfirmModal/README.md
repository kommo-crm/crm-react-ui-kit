# `ConfirmModal` Component

Asks whether to run an action. State, closing and focus work as in [`BaseModal`](../BaseModal/README.md), the parts have the same props as in [`Modal`](../Modal/README.md).

## Anatomy

```text
ConfirmModal.Root
└── ConfirmModal.Dialog
    ├── ConfirmModal.Header
    │   ├── ConfirmModal.HeaderTitle    question
    │   └── ConfirmModal.CloseCrossButton  cross
    ├── ConfirmModal.Description  consequences, optional
    └── ConfirmModal.Footer
        └── ConfirmModal.FooterActions  buttons, the main one first
            └── ConfirmModal.Close      wraps the cancel button
```

## Usage

```tsx
import {
  Button,
  ButtonDangerPrimaryTheme,
  ButtonSecondaryTheme,
} from '@kommo-crm/crm-react-ui-kit/Button';
import {
  ConfirmModal,
  ConfirmModalCloseCrossButtonTheme,
  ConfirmModalDescriptionTheme,
  ConfirmModalDialogTheme,
  ConfirmModalFooterActionsTheme,
  ConfirmModalFooterTheme,
  ConfirmModalHeaderTheme,
  ConfirmModalHeaderTitleTheme,
} from '@kommo-crm/crm-react-ui-kit/ConfirmModal';

<ConfirmModal.Root isOpen={isOpen} onOpenChange={setIsOpen}>
  <ConfirmModal.Dialog theme={ConfirmModalDialogTheme}>
    <ConfirmModal.Header theme={ConfirmModalHeaderTheme}>
      <ConfirmModal.HeaderTitle theme={ConfirmModalHeaderTitleTheme}>
        Delete the pipeline?
      </ConfirmModal.HeaderTitle>
      <ConfirmModal.CloseCrossButton
        theme={ConfirmModalCloseCrossButtonTheme}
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

## Method

`showConfirmModal()` opens the window without JSX and returns a promise with `close()`.

```ts
import { showConfirmModal } from '@kommo-crm/crm-react-ui-kit/ConfirmModal';

const isConfirmed = await showConfirmModal({
  title: 'Delete the pipeline?',
  description: 'All 24 leads will move to the archive.',
  acceptText: 'Delete',
  cancelText: 'Cancel',
  closeLabel: 'Close',
  isDanger: true,
  onAccept: () => deletePipeline(id),
});
```

- The promise gives `true` when the action is confirmed and `onAccept` is done, `false` when the window is closed in another way.
- While the promise of `onAccept` is pending, the button shows a loader and the window doesn't close.
- If `onAccept` fails, the window closes and the promise is rejected with the same error.

It opens above the other windows and lives in its own React root. The contexts of the application don't reach it, so pass a ready text or markup.

## Why it works this way

- **The main button doesn't close the window.** The action may take time or fail, so the consumer closes the window when it is done.
- **On opening, the focus goes to the window, not to a button.** The Enter that opened the window doesn't confirm the action.
- **The role is `alertdialog`.** A screen reader reads the question and the consequences right away.
- **There is no `Content`.** A window with anything besides a text, for example a checkbox, is a [`Modal`](../Modal/README.md).
