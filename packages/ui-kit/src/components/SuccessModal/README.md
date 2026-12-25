# `SuccessModal` Component

Tells that an action is done. State, closing and focus work as in [`BaseModal`](../BaseModal/README.md), the parts have the same props as in [`Modal`](../Modal/README.md).

## Anatomy

```text
SuccessModal.Root
└── SuccessModal.Dialog
    ├── SuccessModal.Header
    │   └── SuccessModal.CloseCrossButton  cross
    ├── SuccessModal.Content      check mark, centres the text
    │   ├── SuccessModal.HeaderTitle
    │   └── SuccessModal.Description  optional
    └── SuccessModal.Footer       optional
        └── SuccessModal.FooterActions    in the centre
```

`Content` draws the check mark itself. It is hidden from a screen reader: the title says the same.

## Usage

```tsx
import { Button, ButtonNeutralTheme } from '@kommo-crm/crm-react-ui-kit/Button';
import {
  SuccessModal,
  SuccessModalTheme,
} from '@kommo-crm/crm-react-ui-kit/SuccessModal';

<SuccessModal.Root
  theme={SuccessModalTheme}
  isOpen={isOpen}
  onOpenChange={setIsOpen}
>
  <SuccessModal.Dialog>
    <SuccessModal.Header>
      <SuccessModal.CloseCrossButton aria-label="Close" />
    </SuccessModal.Header>

    <SuccessModal.Content>
      <SuccessModal.HeaderTitle>
        Successfully submitted
      </SuccessModal.HeaderTitle>
      <SuccessModal.Description>
        The bot will start in a minute.
      </SuccessModal.Description>
    </SuccessModal.Content>

    <SuccessModal.Footer>
      <SuccessModal.FooterActions>
        <Button theme={ButtonNeutralTheme}>Go to Salesbot</Button>
      </SuccessModal.FooterActions>
    </SuccessModal.Footer>
  </SuccessModal.Dialog>
</SuccessModal.Root>;
```

## Method

`showSuccessModal()` opens the window without JSX and returns a promise with `close()`. There is no timer inside: to hide the window by itself, call `close()`.

```ts
import { showSuccessModal } from '@kommo-crm/crm-react-ui-kit/SuccessModal';

const modal = showSuccessModal({
  title: 'Successfully submitted',
  description: 'The bot will start in a minute.',
  closeLabel: 'Close',
});

setTimeout(modal.close, 2000);
```

It opens above the other windows and lives in its own React root. The contexts of the application don't reach it, so pass a ready text or markup.

## Why it works this way

- **The title is in `Content`, not in `Header`.** It stands under the check mark, and `Header` holds only the cross.
- **The role stays `dialog`.** Nothing went wrong, so the message doesn't have to interrupt a screen reader.
