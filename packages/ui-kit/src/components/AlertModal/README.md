# `AlertModal` Component

Tells about an event that needs no decision, with a single button. State, closing and focus work as in [`BaseModal`](../BaseModal/README.md), the parts have the same props as in [`Modal`](../Modal/README.md).

## Anatomy

```text
AlertModal.Root
└── AlertModal.Dialog
    ├── AlertModal.Header
    │   ├── AlertModal.Title
    │   └── AlertModal.CrossCloseButton  cross
    ├── AlertModal.Description           text, optional
    └── AlertModal.Footer
        └── AlertModal.FooterActions
            └── AlertModal.Close         wraps the button
```

## Usage

With props it is a ready window:

```tsx
import { AlertModal } from '@kommo-crm/crm-react-ui-kit/AlertModal';

<AlertModal
  isOpen={isOpen}
  onOpenChange={setIsOpen}
  title="The new menu is on"
  description="You can switch back to the classic menu at any time."
  acceptText="Got it"
  closeLabel="Close"
/>;
```

The button closes the window with the reason `accept`. Enter presses it while the focus is on the window itself.

The same window opens without JSX by [`showModal()`](../BaseModal/README.md#without-jsx):

```ts
import { showModal } from '@kommo-crm/crm-react-ui-kit/BaseModal';
import { AlertModal } from '@kommo-crm/crm-react-ui-kit/AlertModal';

showModal(AlertModal, {
  title: 'The new menu is on',
  description: 'You can switch back to the classic menu at any time.',
  acceptText: 'Got it',
  closeLabel: 'Close',
});
```

## Parts

A window with another content is built from the parts:

```tsx
import { Button, ButtonPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/Button';
import {
  AlertModal,
  AlertModalCrossCloseButtonTheme,
  AlertModalDescriptionTheme,
  AlertModalDialogTheme,
  AlertModalFooterActionsTheme,
  AlertModalFooterTheme,
  AlertModalHeaderTheme,
  AlertModalTitleTheme,
} from '@kommo-crm/crm-react-ui-kit/AlertModal';

<AlertModal.Root isOpen={isOpen} onOpenChange={setIsOpen}>
  <AlertModal.Dialog theme={AlertModalDialogTheme}>
    <AlertModal.Header theme={AlertModalHeaderTheme}>
      <AlertModal.Title theme={AlertModalTitleTheme}>
        The new menu is on
      </AlertModal.Title>
      <AlertModal.CrossCloseButton
        theme={AlertModalCrossCloseButtonTheme}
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

## Why it works this way

- **The role is `alertdialog`.** A screen reader reads the message right away.
- **There is no `Content`.** A window with anything besides a text is a [`Modal`](../Modal/README.md).
