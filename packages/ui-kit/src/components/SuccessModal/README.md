# `SuccessModal` Component

Tells that an action is done. State, closing and focus work as in [`BaseModal`](../BaseModal/README.md), the parts have the same props as in [`Modal`](../Modal/README.md).

## Anatomy

```text
SuccessModal.Root
└── SuccessModal.Dialog
    ├── SuccessModal.Header
    │   └── SuccessModal.CrossCloseButton  cross
    ├── SuccessModal.Content               check mark, centres the text
    │   ├── SuccessModal.Title
    │   └── SuccessModal.Description       optional
    └── SuccessModal.Footer                optional
        └── SuccessModal.FooterActions     in the centre
            └── SuccessModal.Close         wraps a button that closes, optional
```

`Content` draws the check mark itself. It is hidden from a screen reader: the title says the same.

## Usage

With props it is a ready window:

```tsx
import { SuccessModal } from '@kommo-crm/crm-react-ui-kit/SuccessModal';

<SuccessModal
  isOpen={isOpen}
  onOpenChange={setIsOpen}
  title="Successfully submitted"
  description="The bot will start in a minute."
  closeLabel="Close"
/>;
```

`actionText` adds a button. It closes the window with the reason `accept`, and `onAction` is called right after that. Enter presses it while the focus is on the window itself.

There is no timer inside: to hide the window by itself, close it from the code.

The same window opens without JSX by [`showModal()`](../BaseModal/README.md#without-jsx):

```ts
import { showModal } from '@kommo-crm/crm-react-ui-kit/BaseModal';
import { SuccessModal } from '@kommo-crm/crm-react-ui-kit/SuccessModal';

const modal = showModal(SuccessModal, {
  title: 'Successfully submitted',
  description: 'The bot will start in a minute.',
  closeLabel: 'Close',
});

setTimeout(modal.close, 2000);
```

## Parts

A window with another content is built from the parts:

```tsx
import { Button, ButtonNeutralTheme } from '@kommo-crm/crm-react-ui-kit/Button';
import {
  SuccessModal,
  SuccessModalCrossCloseButtonTheme,
  SuccessModalContentTheme,
  SuccessModalDescriptionTheme,
  SuccessModalDialogTheme,
  SuccessModalFooterActionsTheme,
  SuccessModalFooterTheme,
  SuccessModalHeaderTheme,
  SuccessModalTitleTheme,
} from '@kommo-crm/crm-react-ui-kit/SuccessModal';

<SuccessModal.Root isOpen={isOpen} onOpenChange={setIsOpen}>
  <SuccessModal.Dialog theme={SuccessModalDialogTheme}>
    <SuccessModal.Header theme={SuccessModalHeaderTheme}>
      <SuccessModal.CrossCloseButton
        theme={SuccessModalCrossCloseButtonTheme}
        aria-label="Close"
      />
    </SuccessModal.Header>

    <SuccessModal.Content theme={SuccessModalContentTheme}>
      <SuccessModal.Title theme={SuccessModalTitleTheme}>
        Successfully submitted
      </SuccessModal.Title>
      <SuccessModal.Description theme={SuccessModalDescriptionTheme}>
        The bot will start in a minute.
      </SuccessModal.Description>
    </SuccessModal.Content>

    <SuccessModal.Footer theme={SuccessModalFooterTheme}>
      <SuccessModal.FooterActions theme={SuccessModalFooterActionsTheme}>
        <Button theme={ButtonNeutralTheme}>Go to Salesbot</Button>
      </SuccessModal.FooterActions>
    </SuccessModal.Footer>
  </SuccessModal.Dialog>
</SuccessModal.Root>;
```

## Why it works this way

- **The title is in `Content`, not in `Header`.** It stands under the check mark, and `Header` holds only the cross.
- **The role stays `dialog`.** Nothing went wrong, so the message doesn't have to interrupt a screen reader.
