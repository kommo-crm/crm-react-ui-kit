# `PaywallModal` Component

Appears when a feature is not in the plan or a limit is reached. Built on [`BaseModal`](../BaseModal/README.md): state, closing, focus and loading work as there.

## Anatomy

```text
PaywallModal.Root
└── PaywallModal.Dialog
    ├── PaywallModal.Ribbon       name of the plan in the corner, optional
    ├── PaywallModal.Header
    │   └── PaywallModal.HeaderTitle
    ├── PaywallModal.Description  optional
    ├── PaywallModal.Content      optional
    ├── PaywallModal.AsideContent media in the right half, optional
    └── PaywallModal.Footer       stands at the bottom of the window
        └── PaywallModal.FooterActions
            └── PaywallModal.Close
```

## Usage

```tsx
import {
  Button,
  ButtonPrimaryTheme,
  ButtonSecondaryTheme,
} from '@kommo-crm/crm-react-ui-kit/Button';
import {
  PaywallModal,
  PaywallModalLargeTheme,
} from '@kommo-crm/crm-react-ui-kit/PaywallModal';

<PaywallModal.Root
  theme={PaywallModalLargeTheme}
  isOpen={isOpen}
  onOpenChange={setIsOpen}
>
  <PaywallModal.Dialog>
    <PaywallModal.Ribbon label="Pro plan" />

    <PaywallModal.Header>
      <PaywallModal.HeaderTitle>Limit reached</PaywallModal.HeaderTitle>
    </PaywallModal.Header>

    <PaywallModal.Description>
      You are using 2 of 2 available connections.
    </PaywallModal.Description>

    <PaywallModal.AsideContent>
      <video src={videoUrl} autoPlay loop muted />
    </PaywallModal.AsideContent>

    <PaywallModal.Footer>
      <PaywallModal.FooterActions>
        <Button theme={ButtonPrimaryTheme}>Go to billing</Button>
        <PaywallModal.Close asChild>
          <Button theme={ButtonSecondaryTheme}>Close</Button>
        </PaywallModal.Close>
      </PaywallModal.FooterActions>
    </PaywallModal.Footer>
  </PaywallModal.Dialog>
</PaywallModal.Root>;
```

`PaywallModalSmallTheme` is for a text, `PaywallModalLargeTheme` for a window with `Content` and `AsideContent`.

## Without JSX

A window with nothing but a text is opened by `showPaywallModal()`. It returns a promise with `close()`.

```ts
import { showPaywallModal } from '@kommo-crm/crm-react-ui-kit/PaywallModal';

showPaywallModal({
  ribbonLabel: 'Pro plan',
  title: 'Limit reached',
  description: 'You are using 2 of 2 available connections.',
  acceptText: 'Go to billing',
  onAccept: openBilling,
  cancelText: 'Close',
});
```

- Both buttons close the window, `onAccept` and `onCancel` are called right after that. Escape and a click on the overlay call neither.
- Without `ribbonLabel` there is no ribbon, without `cancelText` there is only the main button.

It opens above the other windows and lives in its own React root. The contexts of the application don't reach it, so pass a ready text or markup. A window with `Content` and `AsideContent` is described in JSX.

## Why it works this way

- **There is no cross.** The ribbon takes its corner, so `PaywallModal.Close` in the footer is the only visible way to close the window. Don't leave it out.
- **It has its own theme, not the one of `Modal`.** The two windows only look alike: other text sizes, a minimum height, a ribbon instead of the cross. A change of one must not move the other.
- **`Header` leaves room for the ribbon.** Without the ribbon, or when it stands above the media, the title takes the whole width.
