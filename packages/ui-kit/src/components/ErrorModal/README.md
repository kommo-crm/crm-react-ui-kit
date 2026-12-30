# `ErrorModal` Component

Shows an error that interrupted an action. State, closing and focus work as in [`BaseModal`](../BaseModal/README.md), the parts have the same props as in [`Modal`](../Modal/README.md).

## Anatomy

```text
ErrorModal.Root
└── ErrorModal.Dialog
    ├── ErrorModal.Header
    │   ├── ErrorModal.Title             text of the error
    │   └── ErrorModal.CrossCloseButton  cross
    ├── ErrorModal.Description           explanation, optional
    └── ErrorModal.Footer                optional
        └── ErrorModal.FooterActions     in the centre
            └── ErrorModal.Close         wraps a button that closes, optional
```

## Usage

With props it is a ready window:

```tsx
import { ErrorModal } from '@kommo-crm/crm-react-ui-kit/ErrorModal';

<ErrorModal
  isOpen={isOpen}
  onOpenChange={setIsOpen}
  title="Oops! Something went wrong"
  description="Check the connection and try again."
  closeLabel="Close"
  actionText="Try again"
  onAction={handleRetry}
/>;
```

The button closes the window with the reason `accept`, and `onAction` is called right after that. Enter presses it while the focus is on the window itself. Without `actionText` there is no button.

The same window opens without JSX by [`showModal()`](../BaseModal/README.md#without-jsx):

```ts
import { showModal } from '@kommo-crm/crm-react-ui-kit/BaseModal';
import { ErrorModal } from '@kommo-crm/crm-react-ui-kit/ErrorModal';

showModal(ErrorModal, {
  title: 'Oops! Something went wrong',
  closeLabel: 'Close',
  actionText: 'Try again',
  onAction: handleRetry,
});
```

## Parts

A window with another content is built from the parts:

```tsx
import { Button, ButtonNeutralTheme } from '@kommo-crm/crm-react-ui-kit/Button';
import {
  ErrorModal,
  ErrorModalCrossCloseButtonTheme,
  ErrorModalDialogTheme,
  ErrorModalFooterActionsTheme,
  ErrorModalFooterTheme,
  ErrorModalHeaderTheme,
  ErrorModalTitleTheme,
} from '@kommo-crm/crm-react-ui-kit/ErrorModal';

<ErrorModal.Root isOpen={isOpen} onOpenChange={setIsOpen}>
  <ErrorModal.Dialog theme={ErrorModalDialogTheme}>
    <ErrorModal.Header theme={ErrorModalHeaderTheme}>
      <ErrorModal.Title theme={ErrorModalTitleTheme}>
        Oops! Something went wrong
      </ErrorModal.Title>
      <ErrorModal.CrossCloseButton
        theme={ErrorModalCrossCloseButtonTheme}
        aria-label="Close"
      />
    </ErrorModal.Header>

    <ErrorModal.Footer theme={ErrorModalFooterTheme}>
      <ErrorModal.FooterActions theme={ErrorModalFooterActionsTheme}>
        <Button theme={ButtonNeutralTheme} onClick={handleRetry}>
          Try again
        </Button>
      </ErrorModal.FooterActions>
    </ErrorModal.Footer>
  </ErrorModal.Dialog>
</ErrorModal.Root>;
```

## Why it works this way

- **The role is `alertdialog`.** A screen reader reads the error right away.
- **The title has the same room on both sides**, set in `ErrorModalHeaderTheme`. Next to the cross it would otherwise look shifted from the centre.
