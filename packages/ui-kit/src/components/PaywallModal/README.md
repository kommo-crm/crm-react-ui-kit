# `PaywallModal` Component

Appears when a feature is not in the plan or a limit is reached. Built on [`BaseModal`](../BaseModal/README.md): state, closing, focus and loading work as there.

## Anatomy

```text
PaywallModal.Root
└── PaywallModal.Dialog
    ├── PaywallModal.Ribbon             name of the plan in the corner, optional
    ├── PaywallModal.Header
    │   └── PaywallModal.Title
    ├── PaywallModal.Description        optional
    ├── PaywallModal.Content            optional
    ├── PaywallModal.Image              media on the right, optional
    └── PaywallModal.Footer             stands at the bottom of the window
        └── PaywallModal.FooterActions
            └── PaywallModal.Close
```

## Usage

With props it is a ready window:

```tsx
import { PaywallModal } from '@kommo-crm/crm-react-ui-kit/PaywallModal';

<PaywallModal
  isOpen={isOpen}
  onOpenChange={setIsOpen}
  ribbonText="Pro plan"
  title="Limit reached"
  description="You are using 2 of 2 available connections."
  acceptText="Go to billing"
  onAccept={openBilling}
  cancelText="Close"
/>;
```

- `onAccept` and Enter work as in [`ConfirmModal`](../ConfirmModal/README.md#usage).
- `onCancel` is called by the second button when the window is already closing. Escape and a click on the overlay don't call it.
- Without `ribbonText` there is no ribbon, without `cancelText` there is only the main button.

The same window opens without JSX by [`showModal()`](../BaseModal/README.md#without-jsx):

```ts
import { showModal } from '@kommo-crm/crm-react-ui-kit/BaseModal';
import { PaywallModal } from '@kommo-crm/crm-react-ui-kit/PaywallModal';

showModal(PaywallModal, {
  title: 'Limit reached',
  acceptText: 'Go to billing',
  onAccept: openBilling,
  cancelText: 'Close',
});
```

## Parts

A window with `Content` and `Image` is built from the parts:

```tsx
import {
  Button,
  ButtonPrimaryTheme,
  ButtonSecondaryTheme,
} from '@kommo-crm/crm-react-ui-kit/Button';
import {
  PaywallModal,
  PaywallModalImageTheme,
  PaywallModalDescriptionTheme,
  PaywallModalDialogLargeTheme,
  PaywallModalFooterActionsTheme,
  PaywallModalFooterTheme,
  PaywallModalHeaderTheme,
  PaywallModalTitleTheme,
  PaywallModalRibbonTheme,
} from '@kommo-crm/crm-react-ui-kit/PaywallModal';

<PaywallModal.Root isOpen={isOpen} onOpenChange={setIsOpen}>
  <PaywallModal.Dialog theme={PaywallModalDialogLargeTheme}>
    <PaywallModal.Ribbon theme={PaywallModalRibbonTheme}>
      Pro plan
    </PaywallModal.Ribbon>

    <PaywallModal.Header theme={PaywallModalHeaderTheme}>
      <PaywallModal.Title theme={PaywallModalTitleTheme}>
        Limit reached
      </PaywallModal.Title>
    </PaywallModal.Header>

    <PaywallModal.Description theme={PaywallModalDescriptionTheme}>
      You are using 2 of 2 available connections.
    </PaywallModal.Description>

    <PaywallModal.Image theme={PaywallModalImageTheme}>
      <video src={videoUrl} autoPlay loop muted />
    </PaywallModal.Image>

    <PaywallModal.Footer theme={PaywallModalFooterTheme}>
      <PaywallModal.FooterActions theme={PaywallModalFooterActionsTheme}>
        <Button theme={ButtonPrimaryTheme}>Go to billing</Button>
        <PaywallModal.Close asChild>
          <Button theme={ButtonSecondaryTheme}>Close</Button>
        </PaywallModal.Close>
      </PaywallModal.FooterActions>
    </PaywallModal.Footer>
  </PaywallModal.Dialog>
</PaywallModal.Root>;
```

Every part with styles has a `theme` of its own. For `Dialog` take `PaywallModalDialogSmallTheme` with a text, `PaywallModalDialogLargeTheme` with `Content` and `Image`. The media takes half of the window. For another share change two keys: `image-width` in the theme of `Image` and `dialog-body-with-image-padding` in the theme of `Dialog`.

## Why it works this way

- **There is no cross.** The ribbon takes its corner, so `PaywallModal.Close` in the footer is the only visible way to close the window. Don't leave it out.
- **It has its own themes, not the ones of `Modal`.** The two windows only look alike: other text sizes, a minimum height, a ribbon instead of the cross. A change of one must not move the other.
- **The padding of the window is `dialog-body-padding`.** `Dialog` puts its children into a body: there the room for the media is counted from the width of the window. The padding of `BaseModal` is `0`.
- **`Header` leaves room for the ribbon.** Without the ribbon, or when it stands above the media, the title takes the whole width.
