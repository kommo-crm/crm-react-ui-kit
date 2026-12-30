import React, { useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';

import {
  useDismissableLayer,
  useFocusScope,
} from '@kommo-crm/page-layers/react';
import { lockScroll } from '@kommo-crm/page-layers/ScrollLock';

import { Button, ButtonPrimaryTheme } from '@ui-kit/components/Button';
import { CheckboxLightTheme } from '@ui-kit/components/Checkbox';
import {
  CheckboxesDropdown,
  CheckboxesDropdownButtonTheme,
  CheckboxesDropdownItemTheme,
  CheckboxesDropdownListTheme,
  CheckboxesDropdownValueTheme,
} from '@ui-kit/components/CheckboxesDropdown';
import {
  ColorPicker,
  ColorPickerContentTheme,
  ColorPickerControlsTheme,
} from '@ui-kit/components/ColorPicker';
import { ContextMenu } from '@ui-kit/components/ContextMenu';
import {
  DatePicker,
  DatePickerButtonTheme,
  DatePickerCalendarTheme,
  DatePickerContentTheme,
  DatePickerIconTheme,
} from '@ui-kit/components/DatePicker';
import { InputLightTheme } from '@ui-kit/components/Input';
import { Modal, ModalDialogSmallTheme } from '@ui-kit/components/Modal';
import { SelectButtonLightTheme } from '@ui-kit/components/SelectButton';
import {
  Select,
  type SelectItem,
  SelectArrowTheme,
  SelectItemTheme,
  SelectListTheme,
  SelectRootTheme,
  SelectSearchInputTheme,
  SelectSearchTheme,
} from '@ui-kit/components/Select';
import {
  SideModal,
  SideModalContentTheme,
  SideModalDialogTheme,
} from '@ui-kit/components/SideModal';
import {
  Suggest,
  SuggestFieldTheme,
  SuggestItemTheme,
  SuggestListTheme,
} from '@ui-kit/components/Suggest';

import '@ui-kit/stylesheets/theme.css';

/**
 * `foreign` is a window of the application itself: it is made without the kit,
 * directly on `@kommo-crm/page-layers`.
 */
export type WindowKind = 'modal' | 'side' | 'foreign';

interface WindowProps {
  label: string;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  children: React.ReactNode;
}

const FOREIGN_OVERLAY_STYLE: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  zIndex: 1000,
  background: 'rgba(0, 0, 0, 0.4)',
};

const FOREIGN_DIALOG_STYLE: React.CSSProperties = {
  width: 400,
  margin: '100px auto',
  padding: 32,
  background: 'white',
};

const ForeignDialog = (props: Omit<WindowProps, 'isOpen'>) => {
  const { label, onOpenChange, children } = props;

  const [overlay, setOverlay] = useState<HTMLDivElement | null>(null);
  const [dialog, setDialog] = useState<HTMLDivElement | null>(null);

  const layerProps = useDismissableLayer(dialog, {
    isOpen: true,
    outsideElement: overlay,
    onDismiss: () => onOpenChange(false),
  });
  const focusScopeProps = useFocusScope(dialog, { isOpen: true });

  useLayoutEffect(() => (dialog ? lockScroll(dialog) : undefined), [dialog]);

  return (
    <div ref={setOverlay} style={FOREIGN_OVERLAY_STYLE}>
      <div
        ref={setDialog}
        role="dialog"
        aria-label={label}
        tabIndex={-1}
        style={FOREIGN_DIALOG_STYLE}
        {...layerProps}
        {...focusScopeProps}
      >
        {children}
      </div>
    </div>
  );
};

const Window = (props: WindowProps & { kind: WindowKind }) => {
  const { kind, label, isOpen, onOpenChange, children } = props;

  if (kind === 'modal') {
    return (
      <Modal.Root isOpen={isOpen} onOpenChange={onOpenChange}>
        <Modal.Dialog theme={ModalDialogSmallTheme} aria-label={label}>
          {children}
        </Modal.Dialog>
      </Modal.Root>
    );
  }

  if (kind === 'side') {
    return (
      <SideModal.Root isOpen={isOpen} onOpenChange={onOpenChange}>
        <SideModal.Dialog theme={SideModalDialogTheme} aria-label={label}>
          <SideModal.Content theme={SideModalContentTheme}>
            {children}
          </SideModal.Content>
        </SideModal.Dialog>
      </SideModal.Root>
    );
  }

  return isOpen
    ? createPortal(
        <ForeignDialog label={label} onOpenChange={onOpenChange}>
          {children}
        </ForeignDialog>,
        document.body
      )
    : null;
};

/**
 * Two windows, the upper one is opened from the lower one.
 */
export const TwoWindowsPlayground = (props: {
  lower: WindowKind;
  upper: WindowKind;
}) => {
  const { lower, upper } = props;

  const [isLowerOpen, setIsLowerOpen] = useState(false);
  const [isUpperOpen, setIsUpperOpen] = useState(false);

  const handleLowerOpenChange = (isOpen: boolean) => setIsLowerOpen(isOpen);
  const handleUpperOpenChange = (isOpen: boolean) => setIsUpperOpen(isOpen);

  return (
    <>
      <button onClick={() => handleLowerOpenChange(true)}>Open lower</button>

      <Window
        kind={lower}
        label="Lower"
        isOpen={isLowerOpen}
        onOpenChange={handleLowerOpenChange}
      >
        <button onClick={() => handleUpperOpenChange(true)}>Open upper</button>
        <input aria-label="Lower field" />

        <Window
          kind={upper}
          label="Upper"
          isOpen={isUpperOpen}
          onOpenChange={handleUpperOpenChange}
        >
          <input aria-label="First field" />
          <input aria-label="Last field" />
        </Window>
      </Window>
    </>
  );
};

const SELECT_ITEMS: SelectItem[] = [
  { value: 'new', option: 'New' },
  { value: 'closed', option: 'Closed' },
];

const StatusSelect = () => {
  const [value, setValue] = useState(SELECT_ITEMS[0]);

  const handleChange = (item: SelectItem) => setValue(item);

  return (
    <Select.Root theme={SelectRootTheme} value={value} onChange={handleChange}>
      <Select.Button theme={SelectButtonLightTheme}>
        <Select.Value />
        <Select.Arrow theme={SelectArrowTheme} />
      </Select.Button>
      <Select.List theme={SelectListTheme}>
        {SELECT_ITEMS.map((item, index) => (
          <Select.Item
            key={item.value}
            theme={SelectItemTheme}
            item={item}
            index={index}
          />
        ))}
      </Select.List>
    </Select.Root>
  );
};

const ActionsMenu = ({ onSelect }: { onSelect?: () => void }) => (
  <ContextMenu.Root mode="click">
    <ContextMenu.Trigger>Actions</ContextMenu.Trigger>
    <ContextMenu.Portal>
      <ContextMenu.Content direction="down-right">
        <ContextMenu.Item onSelect={onSelect}>Archive</ContextMenu.Item>
      </ContextMenu.Content>
    </ContextMenu.Portal>
  </ContextMenu.Root>
);

/**
 * A window with the popups of the kit inside.
 */
export const PopupsPlayground = ({ kind }: { kind: WindowKind }) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleOpenChange = (nextIsOpen: boolean) => setIsOpen(nextIsOpen);

  return (
    <>
      <button onClick={() => handleOpenChange(true)}>Open window</button>

      <Window
        kind={kind}
        label="Window"
        isOpen={isOpen}
        onOpenChange={handleOpenChange}
      >
        <StatusSelect />
        <ActionsMenu />
      </Window>
    </>
  );
};

const DATE_LABELS = {
  months: Array.from({ length: 12 }, (_, index) => `Month ${index + 1}`),
  weekdays: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
};

const PICKERS = {
  'DatePicker': (
    <DatePicker>
      <DatePicker.Trigger asChild>
        <DatePicker.Button theme={DatePickerButtonTheme} aria-label="Picker">
          <DatePicker.Icon theme={DatePickerIconTheme} />
        </DatePicker.Button>
      </DatePicker.Trigger>
      <DatePicker.Content
        aria-label="Dates"
        theme={DatePickerContentTheme}
        data-testid="popup"
      >
        <DatePicker.Calendar
          theme={DatePickerCalendarTheme}
          labels={DATE_LABELS}
        />
      </DatePicker.Content>
    </DatePicker>
  ),
  'ColorPicker': (
    <ColorPicker defaultValue="#404dd4">
      <ColorPicker.Trigger asChild>
        <Button theme={ButtonPrimaryTheme}>Picker</Button>
      </ColorPicker.Trigger>
      <ColorPicker.Content
        aria-label="Accent color"
        theme={ColorPickerContentTheme}
        data-testid="popup"
      >
        <ColorPicker.Controls
          theme={ColorPickerControlsTheme}
          labels={{ input: 'Color code' }}
        />
      </ColorPicker.Content>
    </ColorPicker>
  ),
  'Suggest': (
    <Suggest>
      <Suggest.Field theme={SuggestFieldTheme}>
        <Suggest.Input theme={InputLightTheme} aria-label="Picker" />
      </Suggest.Field>
      <Suggest.List theme={SuggestListTheme} data-testid="popup">
        {SELECT_ITEMS.map((item) => (
          <Suggest.Item key={item.value} theme={SuggestItemTheme} item={item} />
        ))}
      </Suggest.List>
    </Suggest>
  ),
  'CheckboxesDropdown': (
    <CheckboxesDropdown>
      <CheckboxesDropdown.Button theme={CheckboxesDropdownButtonTheme}>
        <CheckboxesDropdown.Value
          theme={CheckboxesDropdownValueTheme}
          aria-label="Picker"
          labels={{ none: 'None', all: 'All', more: (count) => `+${count}` }}
        />
      </CheckboxesDropdown.Button>
      <CheckboxesDropdown.List theme={CheckboxesDropdownListTheme}>
        <CheckboxesDropdown.Options data-testid="popup">
          {SELECT_ITEMS.map((item) => (
            <CheckboxesDropdown.Item
              key={item.value}
              theme={CheckboxesDropdownItemTheme}
              item={item}
            >
              <CheckboxesDropdown.Checkbox theme={CheckboxLightTheme} />
              <CheckboxesDropdown.Option>
                {item.option}
              </CheckboxesDropdown.Option>
            </CheckboxesDropdown.Item>
          ))}
        </CheckboxesDropdown.Options>
      </CheckboxesDropdown.List>
    </CheckboxesDropdown>
  ),
  'Select with search': (
    <Select.Root theme={SelectRootTheme}>
      <Select.Button theme={SelectButtonLightTheme}>Picker</Select.Button>
      <Select.List theme={SelectListTheme}>
        <Select.Search theme={SelectSearchTheme}>
          <Select.SearchInput
            theme={SelectSearchInputTheme}
            aria-label="Search"
          />
        </Select.Search>
        <Select.Options data-testid="popup">
          {SELECT_ITEMS.map((item) => (
            <Select.Item key={item.value} theme={SelectItemTheme} item={item} />
          ))}
        </Select.Options>
      </Select.List>
    </Select.Root>
  ),
};

export type PickerKind = keyof typeof PICKERS;

/**
 * A window with one of the pickers of the kit inside.
 */
export const PickerPlayground = ({ picker }: { picker: PickerKind }) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleOpenChange = (nextIsOpen: boolean) => setIsOpen(nextIsOpen);

  return (
    <>
      <button onClick={() => handleOpenChange(true)}>Open window</button>

      <Window
        kind="modal"
        label="Window"
        isOpen={isOpen}
        onOpenChange={handleOpenChange}
      >
        {PICKERS[picker]}
      </Window>
    </>
  );
};

/**
 * A window opened by an item of a menu.
 */
export const OpenedFromMenuPlayground = ({ kind }: { kind: WindowKind }) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleOpenChange = (nextIsOpen: boolean) => setIsOpen(nextIsOpen);

  return (
    <>
      <ActionsMenu onSelect={() => handleOpenChange(true)} />

      <Window
        kind={kind}
        label="Window"
        isOpen={isOpen}
        onOpenChange={handleOpenChange}
      >
        <input aria-label="Field" />
      </Window>
    </>
  );
};

/**
 * A form that asks before it closes. Both windows close in one update.
 */
export const ConfirmedClosingPlayground = ({ kind }: { kind: WindowKind }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const handleOpenChange = (nextIsOpen: boolean) => {
    if (nextIsOpen) {
      setIsOpen(true);
    } else {
      setIsConfirmOpen(true);
    }
  };

  const handleConfirmOpenChange = (nextIsOpen: boolean) => {
    setIsConfirmOpen(nextIsOpen);
  };

  const handleDiscard = () => {
    setIsConfirmOpen(false);
    setIsOpen(false);
  };

  return (
    <>
      <button onClick={() => handleOpenChange(true)}>Open form</button>

      <Window
        kind={kind}
        label="Form"
        isOpen={isOpen}
        onOpenChange={handleOpenChange}
      >
        <input aria-label="Field" />
      </Window>

      <Window
        kind="modal"
        label="Confirm"
        isOpen={isConfirmOpen}
        onOpenChange={handleConfirmOpenChange}
      >
        <button onClick={handleDiscard}>Discard</button>
      </Window>
    </>
  );
};

/**
 * Each step is a window of its own: the next one opens in the update that
 * closes the previous one.
 */
export const StepsPlayground = ({ kinds }: { kinds: WindowKind[] }) => {
  const [step, setStep] = useState(0);

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      setStep(0);
    }
  };

  return (
    <>
      <button onClick={() => setStep(1)}>Start</button>

      {kinds.map((kind, index) => (
        <Window
          key={index}
          kind={kind}
          label={`Step ${index + 1}`}
          isOpen={step === index + 1}
          onOpenChange={handleOpenChange}
        >
          <button
            onClick={() => setStep(index + 2)}
          >{`Next ${index + 1}`}</button>
        </Window>
      ))}
    </>
  );
};

/**
 * The upper window lies next to the lower one in JSX, so its events don't go
 * through the lower one.
 */
export const SiblingWindowsPlayground = (props: {
  lower: WindowKind;
  upper: WindowKind;
  onFieldBlur: () => void;
}) => {
  const { lower, upper, onFieldBlur } = props;

  const [isUpperOpen, setIsUpperOpen] = useState(false);

  const handleUpperOpenChange = (isOpen: boolean) => setIsUpperOpen(isOpen);

  return (
    <>
      <Window kind={lower} label="Lower" isOpen onOpenChange={() => undefined}>
        <button onClick={() => handleUpperOpenChange(true)}>Open upper</button>
      </Window>

      <Window
        kind={upper}
        label="Upper"
        isOpen={isUpperOpen}
        onOpenChange={handleUpperOpenChange}
      >
        <button>First button</button>
        {/* eslint-disable-next-line jsx-a11y/no-autofocus */}
        <input aria-label="Field" autoFocus onBlur={onFieldBlur} />
      </Window>
    </>
  );
};

export type LastContent =
  | 'editable'
  | 'radio group'
  | 'disabled fieldset'
  | 'inert block'
  | 'closed details';

/**
 * A window that ends with something `tabIndex` alone tells nothing about.
 */
export const LastContentPlayground = ({ last }: { last: LastContent }) => (
  <Modal.Root isOpen onOpenChange={() => undefined}>
    <Modal.Dialog theme={ModalDialogSmallTheme} aria-label="Window">
      <input aria-label="First field" />
      <input aria-label="Second field" />

      {last === 'editable' && <div contentEditable aria-label="Note" />}

      {last === 'radio group' && (
        <>
          <input type="radio" name="size" aria-label="Small" defaultChecked />
          <input type="radio" name="size" aria-label="Large" />
        </>
      )}

      {last === 'disabled fieldset' && (
        <fieldset disabled>
          <input aria-label="Saving field" />
        </fieldset>
      )}

      {last === 'inert block' && (
        <div {...{ inert: '' }}>
          <input aria-label="Inert field" />
        </div>
      )}

      {last === 'closed details' && (
        <details>
          <summary aria-label="More">More</summary>
          <input aria-label="Hidden field" />
        </details>
      )}
    </Modal.Dialog>
  </Modal.Root>
);

const LINES = Array.from({ length: 60 }, (_, index) => `Line ${index + 1}`);

/**
 * A window higher than the screen with a field on each end.
 */
export const LongFormPlayground = () => (
  <Modal.Root isOpen onOpenChange={() => undefined}>
    <Modal.Dialog theme={ModalDialogSmallTheme} aria-label="Window">
      <input aria-label="First field" />
      {LINES.map((line) => (
        <p key={line}>{line}</p>
      ))}
      <button>Save</button>
    </Modal.Dialog>
  </Modal.Root>
);

/**
 * A short window above a page higher than the screen.
 */
export const LongPagePlayground = () => {
  const [isOpen, setIsOpen] = useState(true);

  const handleOpenChange = (nextIsOpen: boolean) => setIsOpen(nextIsOpen);

  return (
    <>
      <Modal.Root isOpen={isOpen} onOpenChange={handleOpenChange}>
        <Modal.Dialog theme={ModalDialogSmallTheme} aria-label="Window">
          <Modal.Close>Close</Modal.Close>
        </Modal.Dialog>
      </Modal.Root>

      {LINES.map((line) => (
        <p key={line}>{line}</p>
      ))}
    </>
  );
};

/**
 * A page and a window, both higher than the screen.
 */
export const HigherThanScreenPlayground = () => {
  const [isOpen, setIsOpen] = useState(false);

  const handleOpenChange = (nextIsOpen: boolean) => setIsOpen(nextIsOpen);

  return (
    <>
      <button onClick={() => setIsOpen(true)}>Open window</button>

      <Modal.Root isOpen={isOpen} onOpenChange={handleOpenChange}>
        <Modal.Dialog theme={ModalDialogSmallTheme} aria-label="Window">
          {LINES.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </Modal.Dialog>
      </Modal.Root>

      {LINES.map((line) => (
        <p key={line}>{line}</p>
      ))}
    </>
  );
};

/**
 * A panel with nothing but a long text.
 */
export const LongTextInSideModalPlayground = () => (
  <SideModal.Root isOpen onOpenChange={() => undefined}>
    <SideModal.Dialog theme={SideModalDialogTheme} aria-label="Window">
      <SideModal.Content theme={SideModalContentTheme}>
        {LINES.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </SideModal.Content>
    </SideModal.Dialog>
  </SideModal.Root>
);
