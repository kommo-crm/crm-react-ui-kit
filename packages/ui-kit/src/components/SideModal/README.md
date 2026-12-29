# `SideModal` Component

A panel at the right edge of the screen, as high as the screen. State, closing and focus work as in [`BaseModal`](../BaseModal/README.md).

## Anatomy

```text
SideModal.Root                    state, no DOM node
└── SideModal.Dialog              portal, overlay and panel
    ├── SideModal.CloseCrossButton    cross to the left of the panel, optional
    ├── SideModal.Header              optional
    │   ├── SideModal.HeaderTitle         h2, name for a screen reader
    │   └── SideModal.HeaderActions       menu or buttons, optional
    ├── SideModal.Content             block inside of a scroll area
    └── SideModal.Footer              optional
        └── SideModal.FooterActions       buttons, the main one first
            └── SideModal.Close               button, optional
```

## Usage

```tsx
import {
  Button,
  ButtonPrimaryTheme,
  ButtonSecondaryTheme,
} from '@kommo-crm/crm-react-ui-kit/Button';
import {
  SideModal,
  SideModalCloseCrossButtonTheme,
  SideModalContentTheme,
  SideModalDialogTheme,
  SideModalFooterActionsTheme,
  SideModalFooterTheme,
  SideModalHeaderTheme,
  SideModalHeaderTitleTheme,
} from '@kommo-crm/crm-react-ui-kit/SideModal';

<SideModal.Root isOpen={isOpen} onOpenChange={setIsOpen}>
  <SideModal.Dialog theme={SideModalDialogTheme}>
    <SideModal.CloseCrossButton
      theme={SideModalCloseCrossButtonTheme}
      aria-label="Close"
    />

    <SideModal.Header theme={SideModalHeaderTheme}>
      <SideModal.HeaderTitle theme={SideModalHeaderTitleTheme}>
        Scheduling
      </SideModal.HeaderTitle>
    </SideModal.Header>

    <SideModal.Content theme={SideModalContentTheme}>
      <SchedulingForm />
    </SideModal.Content>

    <SideModal.Footer theme={SideModalFooterTheme}>
      <SideModal.FooterActions theme={SideModalFooterActionsTheme}>
        <Button theme={ButtonPrimaryTheme} onClick={handleSave}>
          Save
        </Button>
        <SideModal.Close asChild>
          <Button theme={ButtonSecondaryTheme}>Cancel</Button>
        </SideModal.Close>
      </SideModal.FooterActions>
    </SideModal.Footer>
  </SideModal.Dialog>
</SideModal.Root>;
```

A panel without a header needs `aria-label` on `SideModal.Dialog`.

## Tabs in the header

Everything in `Header` besides the title and the actions takes a row of its own and touches the bottom of the header. `Tabs` wraps both the header and the content, and `display: contents` keeps it out of the layout of the panel:

```tsx
<Tabs
  theme={TabsPrimaryTheme}
  defaultValue="availability"
  style={{ display: 'contents' }}
>
  <SideModal.Header theme={SideModalHeaderTheme}>
    <SideModal.HeaderTitle theme={SideModalHeaderTitleTheme}>
      Alex Green
    </SideModal.HeaderTitle>
    <Tabs.List>
      <Tabs.Trigger value="availability">Availability</Tabs.Trigger>
      <Tabs.Trigger value="profile">Booking profile</Tabs.Trigger>
    </Tabs.List>
  </SideModal.Header>

  <SideModal.Content theme={SideModalContentTheme}>
    <Tabs.Content value="availability">
      <Availability />
    </Tabs.Content>
    <Tabs.Content value="profile">
      <BookingProfile />
    </Tabs.Content>
  </SideModal.Content>
</Tabs>
```

## Scrolling

Only `Content` scrolls, `Header` and `Footer` stay in place. The content lies in a [`ScrollArea`](../ScrollArea/ScrollArea.tsx).

While the content is higher than the panel, the scroll area is a `Tab` stop, so it scrolls with the keyboard even without a single button inside.

## Loading

The panel opens at once. While the data is loading, put a loader into `Content`: the panel has no `isLoading`. If the code of the panel itself is loading, wrap it in [`BaseModal.Suspense`](../BaseModal/README.md#loading).

## Theming

Every part with styles has a `theme` of its own, named after it: `SideModalHeaderTheme` for `SideModal.Header`. The theme of `Dialog` is for the overlay and the panel, the theme of `Content` also for the scrollbar. The keys of a part have its name: `--crm-ui-kit-side-modal-dialog-width`, `--crm-ui-kit-side-modal-header-padding`.

- `dialog-overlay-left` moves the overlay away from the left edge of the screen, as in `BaseModal`.
- `dialog-with-close-cross-button-max-width` and `dialog-closed-transform` leave room for the cross. Change them together with `close-cross-button-size`.
- `header-title-margin` and `header-actions-margin` set the distance to the tabs, or to the edge of the header without them. Change them together.
- `dialog-background` is for the panel and the header, `content-background` for the content.

With `prefers-reduced-motion` the panel appears without moving.

## Why it works this way

- **On a narrow screen the panel shrinks and the cross stays.** `CloseCrossButton` reports itself to `Root`, and the panel leaves room for it. Without the cross the panel takes the whole width.
- **The overlay has `overflow: clip` where the browser supports it.** With `hidden` a field with `autoFocus` scrolls the overlay to the panel that is still outside of the screen, and the animation breaks.
