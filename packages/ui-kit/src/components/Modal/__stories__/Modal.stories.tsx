import React, { type ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { action } from '@storybook/addon-actions';
import { useArgs } from '@storybook/preview-api';

import { CanvasCentered } from '@storybook-utils/constants';

import { i18n } from '@i18n';

import { showModal } from '@ui-kit/components/BaseModal';
import {
  Button,
  ButtonPrimaryTheme,
  ButtonSecondaryTheme,
} from '@ui-kit/components/Button';
import { CheckboxLightTheme } from '@ui-kit/components/Checkbox';
import {
  CheckboxesDropdown,
  CheckboxesDropdownArrowTheme,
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
import { ConfirmModal } from '@ui-kit/components/ConfirmModal';
import { ContextMenu } from '@ui-kit/components/ContextMenu';
import {
  DatePicker,
  DatePickerButtonTheme,
  DatePickerCalendarTheme,
  DatePickerContentTheme,
  DatePickerIconTheme,
} from '@ui-kit/components/DatePicker';
import { englishLabels } from '@ui-kit/components/DatePicker/__stories__/DatePicker.labels';
import { Input, InputLightTheme } from '@ui-kit/components/Input';
import {
  Select,
  SelectArrowTheme,
  SelectButtonLightTheme,
  SelectEmptyTheme,
  type SelectItem,
  SelectItemTheme,
  SelectListTheme,
  SelectRootTheme,
  SelectSearchClearTheme,
  SelectSearchIconTheme,
  SelectSearchInputTheme,
  SelectSearchTheme,
} from '@ui-kit/components/Select';
import {
  Suggest,
  SuggestEmptyTheme,
  SuggestFieldTheme,
  SuggestItemTheme,
  SuggestListTheme,
} from '@ui-kit/components/Suggest';
import {
  Text,
  TextInheritColorTheme,
  TextSecondaryDarkTheme,
} from '@ui-kit/components/Text';

import {
  Modal,
  ModalCrossCloseButtonTheme,
  ModalContentTheme,
  ModalDescriptionTheme,
  ModalDialogLargeTheme,
  ModalDialogMediumTheme,
  ModalDialogSmallTheme,
  ModalFooterActionsTheme,
  ModalFooterTheme,
  ModalHeaderActionsTheme,
  ModalHeaderTheme,
  ModalTitleTheme,
  ModalSubheadingTheme,
  type ModalDialogThemeType,
  type ModalRootProps,
} from '..';

const themeMap = {
  ModalDialogSmallTheme,
  ModalDialogMediumTheme,
  ModalDialogLargeTheme,
};

const USAGE = `
import { useState } from 'react';
import {
  Button,
  ButtonPrimaryTheme,
  ButtonSecondaryTheme,
} from '@kommo-crm/crm-react-ui-kit/Button';
import { Input, InputLightTheme } from '@kommo-crm/crm-react-ui-kit/Input';
import {
  Modal,
  ModalCrossCloseButtonTheme,
  ModalContentTheme,
  ModalDescriptionTheme,
  ModalDialogSmallTheme,
  ModalFooterActionsTheme,
  ModalFooterTheme,
  ModalHeaderTheme,
  ModalTitleTheme,
  ModalSubheadingTheme,
} from '@kommo-crm/crm-react-ui-kit/Modal';

function App() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button theme={ButtonPrimaryTheme} onClick={() => setIsOpen(true)}>
        ${i18n.t('Open window')}
      </Button>

      <Modal.Root isOpen={isOpen} onOpenChange={setIsOpen}>
        <Modal.Dialog theme={ModalDialogSmallTheme}>
          <Modal.Header theme={ModalHeaderTheme}>
            <Modal.Title theme={ModalTitleTheme}>
              ${i18n.t('New task')}
            </Modal.Title>
            <Modal.CrossCloseButton
              theme={ModalCrossCloseButtonTheme}
              aria-label="${i18n.t('Close')}"
            />
          </Modal.Header>

          <Modal.Subheading theme={ModalSubheadingTheme}>
            ${i18n.t('Lead #24817')}
          </Modal.Subheading>

          <Modal.Description theme={ModalDescriptionTheme}>
            ${i18n.t('The assignee will get a notification.')}
          </Modal.Description>

          <Modal.Content theme={ModalContentTheme}>
            <Input theme={InputLightTheme} placeholder="${i18n.t('Task text')}" />
          </Modal.Content>

          <Modal.Footer theme={ModalFooterTheme}>
            <Modal.FooterActions theme={ModalFooterActionsTheme}>
              <Button theme={ButtonPrimaryTheme}>${i18n.t('Save')}</Button>
              <Modal.Close asChild>
                <Button theme={ButtonSecondaryTheme}>${i18n.t('Cancel')}</Button>
              </Modal.Close>
            </Modal.FooterActions>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Root>
    </>
  );
}
`;

const CONTENT = (
  <>
    <Modal.Header theme={ModalHeaderTheme}>
      <Modal.Title theme={ModalTitleTheme}>{i18n.t('New task')}</Modal.Title>
      <Modal.CrossCloseButton
        theme={ModalCrossCloseButtonTheme}
        aria-label={i18n.t('Close')}
      />
    </Modal.Header>

    <Modal.Subheading theme={ModalSubheadingTheme}>
      {i18n.t('Lead #24817')}
    </Modal.Subheading>

    <Modal.Description theme={ModalDescriptionTheme}>
      {i18n.t('The assignee will get a notification.')}
    </Modal.Description>

    <Modal.Content theme={ModalContentTheme}>
      <Input theme={InputLightTheme} placeholder={i18n.t('Task text')} />
    </Modal.Content>

    <Modal.Footer theme={ModalFooterTheme}>
      <Modal.FooterActions theme={ModalFooterActionsTheme}>
        <Button theme={ButtonPrimaryTheme}>{i18n.t('Save')}</Button>
        <Modal.Close asChild>
          <Button theme={ButtonSecondaryTheme}>{i18n.t('Cancel')}</Button>
        </Modal.Close>
      </Modal.FooterActions>
    </Modal.Footer>
  </>
);

type ModalStoryProps = ModalRootProps & {
  /**
   * Theme of `Modal.Dialog`: the size of the window.
   */
  theme: ModalDialogThemeType;
};

const renderModal = (props: ModalStoryProps) => {
  const { theme, children, ...rest } = props;

  const [, setArgs] = useArgs();

  const handleOpenChange: ModalRootProps['onOpenChange'] = (
    isOpen,
    details
  ) => {
    props.onOpenChange?.(isOpen, details);
    setArgs({ isOpen });
  };

  return (
    <>
      <Button
        theme={ButtonPrimaryTheme}
        onClick={() => setArgs({ isOpen: true })}
      >
        {i18n.t('Open window')}
      </Button>

      <Modal.Root {...rest} onOpenChange={handleOpenChange}>
        <Modal.Dialog theme={theme}>{children}</Modal.Dialog>
      </Modal.Root>
    </>
  );
};

const meta = {
  title: 'Modals/Modal',
  parameters: {
    ...CanvasCentered,
    docs: {
      source: { code: USAGE, language: 'jsx' },
    },
  },
  component: Modal.Root,
  argTypes: {
    isOpen: { control: 'boolean' },
    children: { table: { disable: true } },
    theme: {
      description: i18n.t(
        'Theme of the window: its size, background, paddings, overlay and scrollbar.'
      ),
      control: 'select',
      options: Object.keys(themeMap),
      mapping: themeMap,
      table: {
        category: 'Modal.Dialog',
        type: { summary: 'ModalDialogThemeType' },
      },
    },
  },
  args: {
    theme: ModalDialogSmallTheme,
    isOpen: false,
    onOpenChange: action('onOpenChange'),
    children: CONTENT,
  },
  render: renderModal,
} satisfies Meta<ModalStoryProps>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const HeaderActions: Story = {
  args: {
    children: (
      <>
        <Modal.Header theme={ModalHeaderTheme}>
          <Modal.Title theme={ModalTitleTheme}>
            {i18n.t('New task')}
          </Modal.Title>
          <Modal.HeaderActions theme={ModalHeaderActionsTheme}>
            <Modal.Close asChild>
              <Button theme={ButtonSecondaryTheme}>{i18n.t('Cancel')}</Button>
            </Modal.Close>
            <Button theme={ButtonPrimaryTheme}>{i18n.t('Save')}</Button>
          </Modal.HeaderActions>
        </Modal.Header>

        <Modal.Description theme={ModalDescriptionTheme}>
          {i18n.t('The assignee will get a notification.')}
        </Modal.Description>
      </>
    ),
  },
};

const CITIES: SelectItem[] = [
  'New York',
  'Los Angeles',
  'Chicago',
  'Houston',
  'Phoenix',
].map((option) => ({ value: option, option }));

const GRID_STYLE = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: '20px 24px',
};

const renderField = (name: string, control: ReactNode) => (
  <div>
    <Text
      theme={TextSecondaryDarkTheme}
      size="l"
      style={{ display: 'block', marginBottom: 6 }}
    >
      {name}
    </Text>

    {control}
  </div>
);

const SELECT_BUTTON = (
  <Select.Button theme={SelectButtonLightTheme}>
    <Select.Value placeholder={i18n.t('Cities')} />
    <Select.Arrow theme={SelectArrowTheme} />
  </Select.Button>
);

const SELECT_ITEMS = CITIES.map((item) => (
  <Select.Item key={item.value} theme={SelectItemTheme} item={item} />
));

const SELECT = (
  <Select theme={SelectRootTheme}>
    {SELECT_BUTTON}
    <Select.List theme={SelectListTheme}>{SELECT_ITEMS}</Select.List>
  </Select>
);

const SELECT_WITH_SEARCH = (
  <Select theme={SelectRootTheme}>
    {SELECT_BUTTON}
    <Select.List theme={SelectListTheme}>
      <Select.Search theme={SelectSearchTheme}>
        <Select.SearchIcon theme={SelectSearchIconTheme} />
        <Select.SearchInput
          theme={SelectSearchInputTheme}
          aria-label={i18n.t('Search')}
          placeholder={i18n.t('Search')}
        />
        <Select.SearchClear theme={SelectSearchClearTheme} />
      </Select.Search>
      <Select.Options>{SELECT_ITEMS}</Select.Options>
      <Select.Empty theme={SelectEmptyTheme}>
        {i18n.t('No options found')}
      </Select.Empty>
    </Select.List>
  </Select>
);

const CHECKBOXES_DROPDOWN = (
  <CheckboxesDropdown>
    <CheckboxesDropdown.Button theme={CheckboxesDropdownButtonTheme}>
      <CheckboxesDropdown.CheckboxSelectAll
        theme={CheckboxLightTheme}
        aria-label={i18n.t('Select all')}
      />
      <CheckboxesDropdown.Value
        theme={CheckboxesDropdownValueTheme}
        aria-label={i18n.t('Cities')}
        labels={{
          none: i18n.t('None selected'),
          all: i18n.t('All'),
          more: (count) => `+${count} ${i18n.t('options')}`,
        }}
      />
      <CheckboxesDropdown.Arrow theme={CheckboxesDropdownArrowTheme} />
    </CheckboxesDropdown.Button>
    <CheckboxesDropdown.List theme={CheckboxesDropdownListTheme}>
      <CheckboxesDropdown.Options aria-label={i18n.t('Cities')}>
        {CITIES.map((item) => (
          <CheckboxesDropdown.Item
            key={item.value}
            theme={CheckboxesDropdownItemTheme}
            item={item}
          >
            <CheckboxesDropdown.Checkbox theme={CheckboxLightTheme} />
            <CheckboxesDropdown.Option>{item.option}</CheckboxesDropdown.Option>
          </CheckboxesDropdown.Item>
        ))}
      </CheckboxesDropdown.Options>
    </CheckboxesDropdown.List>
  </CheckboxesDropdown>
);

const SUGGEST = (
  <Suggest>
    <Suggest.Field theme={SuggestFieldTheme}>
      <Suggest.Input
        theme={InputLightTheme}
        aria-label={i18n.t('Cities')}
        placeholder={i18n.t('Cities')}
      />
    </Suggest.Field>
    <Suggest.List theme={SuggestListTheme}>
      {CITIES.map(({ value, option }) => (
        <Suggest.Item
          key={value}
          theme={SuggestItemTheme}
          item={{ value, option: String(option) }}
        />
      ))}
      <Suggest.Empty theme={SuggestEmptyTheme}>
        {i18n.t('No options found')}
      </Suggest.Empty>
    </Suggest.List>
  </Suggest>
);

const DATE_PICKER = (
  <DatePicker defaultValue="2026-12-28">
    <DatePicker.Trigger asChild>
      <DatePicker.Button
        theme={DatePickerButtonTheme}
        aria-label={i18n.t('Date')}
      >
        <DatePicker.Icon theme={DatePickerIconTheme} />
        <DatePicker.Value />
      </DatePicker.Button>
    </DatePicker.Trigger>
    <DatePicker.Content
      theme={DatePickerContentTheme}
      aria-label={i18n.t('Date')}
    >
      <DatePicker.Calendar
        theme={DatePickerCalendarTheme}
        labels={englishLabels}
      />
    </DatePicker.Content>
  </DatePicker>
);

const COLOR_PICKER = (
  <ColorPicker defaultValue="#404dd4">
    <ColorPicker.Trigger asChild>
      <Button type="button" theme={ButtonSecondaryTheme}>
        {i18n.t('Accent color')}
      </Button>
    </ColorPicker.Trigger>
    <ColorPicker.Content
      theme={ColorPickerContentTheme}
      aria-label={i18n.t('Accent color')}
    >
      <ColorPicker.Controls
        theme={ColorPickerControlsTheme}
        labels={{ input: i18n.t('Color code') }}
      />
    </ColorPicker.Content>
  </ColorPicker>
);

const renderMenuItem = (text: string) => (
  <ContextMenu.Item>
    <Text theme={TextInheritColorTheme} size="l" isEllipsis>
      {text}
    </Text>
  </ContextMenu.Item>
);

const CONTEXT_MENU = (
  <ContextMenu.Root mode="click">
    <ContextMenu.Trigger asChild>
      <Button theme={ButtonSecondaryTheme}>{i18n.t('Settings')}</Button>
    </ContextMenu.Trigger>
    <ContextMenu.Portal>
      <ContextMenu.Content>
        {renderMenuItem(i18n.t('Edit'))}
        <ContextMenu.Sub mode="hover">
          <ContextMenu.SubTrigger>
            <Text theme={TextInheritColorTheme} size="l" isEllipsis>
              {i18n.t('Lead')}
            </Text>
          </ContextMenu.SubTrigger>
          <ContextMenu.Portal>
            <ContextMenu.SubContent>
              {renderMenuItem(i18n.t('Edit'))}
              {renderMenuItem(i18n.t('Delete'))}
            </ContextMenu.SubContent>
          </ContextMenu.Portal>
        </ContextMenu.Sub>
        {renderMenuItem(i18n.t('Delete'))}
      </ContextMenu.Content>
    </ContextMenu.Portal>
  </ContextMenu.Root>
);

const handleNestedOpen = () => {
  void showModal(ConfirmModal, {
    title: i18n.t('Delete the pipeline?'),
    description: i18n.t('All 24 leads will move to the archive.'),
    acceptText: i18n.t('Delete'),
    cancelText: i18n.t('Cancel'),
    closeLabel: i18n.t('Close'),
  });
};

/**
 * Every dropdown of the kit that shares the layers of the page with a window.
 */
const DROPDOWNS_CONTENT = (
  <>
    <Modal.Header theme={ModalHeaderTheme}>
      <Modal.Title theme={ModalTitleTheme}>
        {i18n.t('Dropdowns in a window')}
      </Modal.Title>
      <Modal.CrossCloseButton
        theme={ModalCrossCloseButtonTheme}
        aria-label={i18n.t('Close')}
      />
    </Modal.Header>

    <Modal.Description theme={ModalDescriptionTheme}>
      {i18n.t('Escape or a click outside closes only what is on top.')}
    </Modal.Description>

    <Modal.Content theme={ModalContentTheme}>
      <div style={GRID_STYLE}>
        {renderField('Select', SELECT)}
        {renderField('Select + Search', SELECT_WITH_SEARCH)}
        {renderField('CheckboxesDropdown', CHECKBOXES_DROPDOWN)}
        {renderField('Suggest', SUGGEST)}
        {renderField('DatePicker', DATE_PICKER)}
        {renderField('ColorPicker', COLOR_PICKER)}
        {renderField('ContextMenu', CONTEXT_MENU)}
      </div>
    </Modal.Content>

    <Modal.Footer theme={ModalFooterTheme}>
      <Modal.FooterActions theme={ModalFooterActionsTheme}>
        <Button theme={ButtonPrimaryTheme} onClick={handleNestedOpen}>
          {i18n.t('Open window')}
        </Button>
        <Modal.Close asChild>
          <Button theme={ButtonSecondaryTheme}>{i18n.t('Cancel')}</Button>
        </Modal.Close>
      </Modal.FooterActions>
    </Modal.Footer>
  </>
);

/**
 * The window is not in `args`: Storybook compares them recursively on every
 * change, and `Select.Root`, which is `Select` itself, makes that endless.
 */
export const Dropdowns: Story = {
  args: { theme: ModalDialogMediumTheme },
  render: (props) => renderModal({ ...props, children: DROPDOWNS_CONTENT }),
};

export const ModalDialogSmall: Story = {
  tags: ['!dev'],
  args: { theme: ModalDialogSmallTheme },
};

export const ModalDialogMedium: Story = {
  tags: ['!dev'],
  args: { theme: ModalDialogMediumTheme },
};

export const ModalDialogLarge: Story = {
  tags: ['!dev'],
  args: { theme: ModalDialogLargeTheme },
};
