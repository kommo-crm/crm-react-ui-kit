# `AlertModal` Component

Tells about an event that needs no decision, with a single button. State, closing and focus work as in [`BaseModal`](../BaseModal/README.md), the parts have the same props as in [`Modal`](../Modal/README.md).

## Anatomy

```text
AlertModal.Root
└── AlertModal.Dialog
    ├── AlertModal.Header
    │   ├── AlertModal.HeaderTitle
    │   └── AlertModal.CloseCrossButton  cross
    ├── AlertModal.Description    text, optional
    └── AlertModal.Footer
        └── AlertModal.FooterActions
            └── AlertModal.Close      wraps the button
```

## Usage

```tsx
import { Button, ButtonPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/Button';
import {
  AlertModal,
  AlertModalCloseCrossButtonTheme,
  AlertModalDescriptionTheme,
  AlertModalDialogTheme,
  AlertModalFooterActionsTheme,
  AlertModalFooterTheme,
  AlertModalHeaderTheme,
  AlertModalHeaderTitleTheme,
} from '@kommo-crm/crm-react-ui-kit/AlertModal';

<AlertModal.Root isOpen={isOpen} onOpenChange={setIsOpen}>
  <AlertModal.Dialog theme={AlertModalDialogTheme}>
    <AlertModal.Header theme={AlertModalHeaderTheme}>
      <AlertModal.HeaderTitle theme={AlertModalHeaderTitleTheme}>
        The new menu is on
      </AlertModal.HeaderTitle>
      <AlertModal.CloseCrossButton
        theme={AlertModalCloseCrossButtonTheme}
        aria-label="Close"
      />
    </AlertModal.Header>

    <AlertModal.Description theme={AlertModalDescriptionTheme}>
      You can switch back to the classic menu at any time.
    </AlertModal.Description>

    <AlertModal.Footer theme={AlertModalFooterTheme}>
      <AlertModal.FooterActions theme={AlertModalFooterActionsTheme}>
        <AlertModal.Close asChild>
          <Button theme={ButtonPrimaryTheme}>Got it</Button>
        </AlertModal.Close>
      </AlertModal.FooterActions>
    </AlertModal.Footer>
  </AlertModal.Dialog>
</AlertModal.Root>;
```

## Method

`showAlertModal()` opens the window without JSX and returns a promise with `close()`.

```ts
import { showAlertModal } from '@kommo-crm/crm-react-ui-kit/AlertModal';

showAlertModal({
  title: 'The new menu is on',
  description: 'You can switch back to the classic menu at any time.',
  acceptText: 'Got it',
  closeLabel: 'Close',
});
```

It opens above the other windows and lives in its own React root. The contexts of the application don't reach it, so pass a ready text or markup.

## Why it works this way

- **The role is `alertdialog`.** A screen reader reads the message right away.
- **There is no `Content`.** A window with anything besides a text is a [`Modal`](../Modal/README.md).
