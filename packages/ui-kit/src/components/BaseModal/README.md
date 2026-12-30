# `BaseModal` Component

A window in the centre of the screen: overlay, container, scrolling and padding. The layout inside is free. For a standard window with a title and buttons take [`Modal`](../Modal/README.md), which is built on this component. For a window without this overlay and container, take [`CoreModal`](../CoreModal/README.md).

## Anatomy

```text
BaseModal.Root                      state, no DOM node
└── BaseModal.Dialog                portal, overlay and container
    ├── BaseModal.Title             h2, name for a screen reader
    ├── BaseModal.CrossCloseButton  cross in the corner, optional
    └── BaseModal.Close             button, optional

BaseModal.Suspense                  loader while the code of the window is loading

showModal()                         opens any window without JSX
```

`Title` and `Close` have no styles. `Close` with `asChild` renders the single child instead of its own button.

`CrossCloseButton` is the same in every window of the kit: don't draw a cross of your own with `Close`. It stands in the top right corner above the content, and the content leaves room for it. The label comes in `aria-label`: the kit has no translations.

## Usage

```tsx
import {
  BaseModal,
  BaseModalCrossCloseButtonTheme,
  BaseModalDialogTheme,
} from '@kommo-crm/crm-react-ui-kit/BaseModal';

<BaseModal.Root isOpen={isOpen} onOpenChange={setIsOpen}>
  <BaseModal.Dialog theme={BaseModalDialogTheme}>
    <BaseModal.CrossCloseButton
      theme={BaseModalCrossCloseButtonTheme}
      aria-label="Close"
    />
    <BaseModal.Title className={s.title}>Import contacts</BaseModal.Title>

    <ImportSteps />
  </BaseModal.Dialog>
</BaseModal.Root>;
```

The window needs a name: `BaseModal.Title`, or `aria-label` on `BaseModal.Dialog`.

## State

In **controlled** mode the parent stores the state: pass `isOpen` and change it in `onOpenChange`. Until then the window stays as it is, so the parent may refuse to close it.

In **uncontrolled** mode the window stores the state itself: `isDefaultOpen` opens it on the first render, and it closes on its own. `onOpenChange` is optional and only reports the closing. To open it again, change `key`. To open a window with a button, use the controlled mode.

The types do not allow `isOpen` and `isDefaultOpen` together. The mode is chosen on mount and does not change.

`onOpenChange` gets the reason in the second argument: `close`, `escape`, `overlay-click` or `page-change`. The main button of a ready window, such as [`ConfirmModal`](../ConfirmModal/README.md), gives `accept`.

```tsx
<BaseModal.Root
  isOpen={isOpen}
  onOpenChange={(nextIsOpen, { reason }) => {
    if (reason === 'overlay-click' && isDirty) {
      return;
    }

    setIsOpen(nextIsOpen);
  }}
>
```

A closed window is unmounted, so the state of its content is lost.

## Unsaved changes

The window asks before it closes, and the one who stores its state decides. Nothing is unmounted until then, so the text in the fields stays.

| Who decides                             | How to leave the window open                                                                      |
| --------------------------------------- | ------------------------------------------------------------------------------------------------- |
| The parent with the window in its JSX   | Don't change `isOpen` in `onOpenChange`                                                           |
| The window itself opened by `showModal` | Don't pass the call of `onOpenChange` on: `Root` takes a handler of the window, not the one given |
| The code that calls `showModal`         | Return `false` from `onCloseRequest`, see [Without JSX](#without-jsx)                             |

```tsx
const DealModal = ({ isOpen, onOpenChange }: ShownModalProps) => {
  const [isAsking, setIsAsking] = useState(false);

  const handleOpenChange: ShownModalProps['onOpenChange'] = (
    nextIsOpen,
    details
  ) => {
    if (isDirty && details.reason !== 'page-change') {
      setIsAsking(true);

      return;
    }

    onOpenChange(nextIsOpen, details);
  };

  return (
    <Modal.Root isOpen={isOpen} onOpenChange={handleOpenChange}>
      …
    </Modal.Root>
  );
};
```

With the reason `page-change` the page of the window is already gone, so let the window close.

## Closing

Escape and a click on the overlay close only the top window. A list, a menu or another window opened above closes first.

`isDismissEnabled={false}` on `BaseModal.Dialog` turns both off, for example while the form is being saved. `BaseModal.Close` and `BaseModal.CrossCloseButton` keep working.

A press on the scrollbar of the overlay and a text selection released on the overlay don't close the window.

## Change of the page

An application that changes its pages without a reload tells the kit about it once:

```ts
import { emitPageChange } from '@kommo-crm/page-layers/PageChange';

router.on('change', () => emitPageChange());
```

Every open window then asks to close with the reason `page-change`, the loader of `BaseModal.Suspense` too. The event reaches all the builds of the kit on the page.

A window that has to stay, for example the one that itself takes the user through the pages, turns it off:

```tsx
<BaseModal.Root
  isOpen={isOpen}
  onOpenChange={setIsOpen}
  isCloseOnPageChangeEnabled={false}
>
```

Pass the same to `BaseModal.Suspense` around such a window.

## Focus

1. On opening, the focus goes to the element with `autoFocus`, otherwise to the window itself. The first button doesn't get it: the Enter that opened the window would press it.
2. `Tab` stays inside the window.
3. On closing, the focus returns to the element that was focused before. It doesn't wait for the exit animation.

`autoFocus` is the only way to choose another element on opening.

If a window with `autoFocus` opens from `onKeyDown`, call `event.preventDefault()` there. Otherwise the same Enter gets into the field and submits the form.

## Loading

The overlay with a spinner has to appear right after the click. Never wait for anything before opening the window.

**The data is loading.** Open the window at once and pass `isLoading` to `Dialog`. The children are not mounted until it becomes `false`, so `autoFocus` inside works as usual. After the window is shown, `isLoading` is ignored: a repeated loading must not hide the content.

```tsx
<BaseModal.Dialog
  theme={BaseModalDialogTheme}
  aria-label="Template"
  isLoading={!data}
>
  {data ? <TemplateForm template={data} /> : null}
</BaseModal.Dialog>
```

**The code is loading.** There is no window yet to pass `isLoading` to, so wrap it in `BaseModal.Suspense`. It fits any window of the kit, `SideModal` too.

```tsx
const TemplateModal = lazy(() => import('./TemplateModal'));

<BaseModal.Suspense
  theme={BaseModalDialogTheme}
  aria-label="Template"
  isOpen={isOpen}
  onOpenChange={setIsOpen}
>
  <TemplateModal isOpen={isOpen} onOpenChange={setIsOpen} />
</BaseModal.Suspense>;
```

- The code is requested at the first opening.
- The window takes the place of the loader on the same overlay. Neither the overlay nor the spinner starts over, even if the window goes on with `isLoading` of its own. On closing, the focus returns to the element that opened the loader.
- Of several windows inside only the first one takes the overlay of the loader, the others draw their own.
- If another window has opened above the loader, the loaded window opens above that one, and the overlay moves with it.
- A part of the window that is loaded by its own `lazy` needs its own `React.Suspense`. Without it the window gives way to the spinner again, and the overlay starts over.
- Escape, a click on the overlay and a change of the page interrupt the loading. The code that arrives later doesn't open the window.
- An error of the loading goes to the closest error boundary.

`aria-label` names the window until its `Title` is mounted.

## Without JSX

`showModal()` opens a window from any code: it takes the component of the window and its props without `isOpen` and `onOpenChange`.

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

The ready windows of the kit fit, and so does a window of the application that takes `isOpen` and `onOpenChange`:

```tsx
const DealModal = ({ isOpen, onOpenChange, dealId }: DealModalProps) => (
  <Modal.Root isOpen={isOpen} onOpenChange={onOpenChange}>
    …
  </Modal.Root>
);

const modal = showModal(DealModal, { dealId });

modal.close();
```

The method returns the window with one function, `close()`. What the user did in the window comes to the callbacks of the window: `onAccept`, `onAction`, `onCancel`.

The third argument is the options of the method. They work for any window:

```ts
const modal = showModal(
  DealModal,
  { dealId },
  {
    onCloseRequest: () => {
      if (isDirty()) {
        askToSave({ onDiscard: () => modal.close() });

        return false;
      }

      return true;
    },
    onClose: () => refreshDeals(),
  }
);
```

- `onCloseRequest` is asked before the window closes by the cross, a button, Escape or a click on the overlay. With `false` the window stays as it is. The main button of a ready window, a change of the page and `close()` don't ask.
- `onClose` is called once, whatever has closed the window, after the callbacks of the window itself. It doesn't wait for the exit animation.
- `theme` and `aria-label` are for the loader. The code of a window created with `React.lazy` is loaded at the first call, and the overlay with a spinner appears at once. Take the theme of `Dialog` of the window.

To wait for the answer, wrap the call in a promise. `onClose` comes last, so it doesn't change the answer that is already given:

```ts
const confirm = () =>
  new Promise<boolean>((resolve) => {
    showModal(
      ConfirmModal,
      { ...texts, onAccept: () => resolve(true) },
      { onClose: () => resolve(false) }
    );
  });
```

- If the code can't be loaded or the window fails to render, the window closes, and the error gets to `window.onerror`, that is to the error monitoring of the page.
- The window opens above the others and lives in its own React root. The contexts of the application don't reach it, so pass ready values.

## Popups inside

The dropdowns of the kit work inside a window: Escape and a click on the overlay close them first. They stand above the window at any `z-index` of it, `Select.List` and `CheckboxesDropdown.List` with `container={document.body}` too.

## Scrolling

A window higher than the screen scrolls as a whole, and the scrollbar of `ScrollArea` stands at the right edge of the overlay. It doesn't move the window. The page below doesn't scroll.

## Position

The window stands in the center, and it stays there when its height changes: both the top and the bottom edges move. With `isAutoCentered={false}` on `BaseModal.Dialog` the window is centered once, on opening, and then its top edge stays in place. Take it for a window whose content changes under the cursor, for example with a list that opens inside.

Such a window is centered again only when its content asks for it:

```tsx
import { useModalCenter } from '@kommo-crm/crm-react-ui-kit/BaseModal';

const TaskForm = () => {
  const center = useModalCenter();

  const handleTypeChange = (type: TaskType) => {
    setType(type);
    center();
  };
};
```

The hook works inside `Dialog` of any window in the center of the screen, `Modal` and the ready ones too. `center()` called together with a change of the state centers the window with the new content.

## Theming

`Dialog` and `CrossCloseButton` have a `theme` each: `BaseModalDialogTheme` and `BaseModalCrossCloseButtonTheme`. The theme of `Dialog` is for the overlay, the window, the scrollbar and the spinner. The keys of a part have its name: `--crm-ui-kit-base-modal-dialog-width`, `--crm-ui-kit-base-modal-cross-close-button-size`.

The kit doesn't know the width of the menu and of the panels on the page, so the application sets it once, for all the windows of the kit:

```css
body {
  --crm-ui-kit-modal-inset-left: 64px;
  --crm-ui-kit-modal-inset-right: 340px;
  --crm-ui-kit-modal-z-index: 1000;
}
```

| Variable                         | What it sets                                   | Without it |
| -------------------------------- | ---------------------------------------------- | ---------- |
| `--crm-ui-kit-modal-inset-left`  | Distance from the left edge of the screen      | `0px`      |
| `--crm-ui-kit-modal-inset-right` | Distance from the right edge of the screen     | `0px`      |
| `--crm-ui-kit-modal-z-index`     | `z-index` of the overlay with the window in it | `1000`     |

The ready themes take these values into `dialog-overlay-left`, `dialog-overlay-right` and `dialog-z-index`. Change these keys only for a window that differs from the others. Write a zero distance with a unit, `0px`: the values may get into `calc()`.

The overlay of every window has the attribute `data-crm-ui-kit-modal-overlay`. The page may find the windows by it and give the overlay a style that the theme doesn't have, such as `transition` of its edges. The variables and the attribute are part of the public contract and change only in a major version.

A theme object has to be a constant: a new object on every render creates a new class.
