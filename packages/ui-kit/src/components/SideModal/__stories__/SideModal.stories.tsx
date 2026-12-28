import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { action } from '@storybook/addon-actions';
import { useArgs } from '@storybook/preview-api';

import { CanvasCentered } from '@storybook-utils/constants';

import { i18n } from '@i18n';

import {
  Button,
  ButtonPrimaryTheme,
  ButtonSecondaryTheme,
} from '@ui-kit/components/Button';
import { Modal, ModalSmallTheme } from '@ui-kit/components/Modal';
import { Text, TextPrimaryTheme } from '@ui-kit/components/Text';

import { SideModal, SideModalTheme, type SideModalRootProps } from '..';

const themeMap = {
  SideModalTheme,
};

const USAGE = `
import { useState } from 'react';
import {
  Button,
  ButtonPrimaryTheme,
  ButtonSecondaryTheme,
} from '@kommo-crm/crm-react-ui-kit/Button';
import { Text, TextPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/Text';
import { SideModal, SideModalTheme } from '@kommo-crm/crm-react-ui-kit/SideModal';

function App() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button theme={ButtonPrimaryTheme} onClick={() => setIsOpen(true)}>
        ${i18n.t('Open window')}
      </Button>

      <SideModal.Root
        theme={SideModalTheme}
        isOpen={isOpen}
        onOpenChange={setIsOpen}
      >
        <SideModal.Dialog>
          <SideModal.CloseCrossButton aria-label="${i18n.t('Close')}" />

          <SideModal.Header>
            <SideModal.HeaderTitle>${i18n.t('Scheduling')}</SideModal.HeaderTitle>
          </SideModal.Header>

          <SideModal.Content>
            <Text theme={TextPrimaryTheme} size="l">
              ${i18n.t('Scheduling text')}
            </Text>
          </SideModal.Content>

          <SideModal.Footer>
            <SideModal.FooterActions>
              <Button theme={ButtonPrimaryTheme}>${i18n.t('Save')}</Button>
              <SideModal.Close asChild>
                <Button theme={ButtonSecondaryTheme}>${i18n.t('Cancel')}</Button>
              </SideModal.Close>
            </SideModal.FooterActions>
          </SideModal.Footer>
        </SideModal.Dialog>
      </SideModal.Root>
    </>
  );
}
`;

const DIALOG = (
  <SideModal.Dialog>
    <SideModal.CloseCrossButton aria-label={i18n.t('Close')} />

    <SideModal.Header>
      <SideModal.HeaderTitle>{i18n.t('Scheduling')}</SideModal.HeaderTitle>
    </SideModal.Header>

    <SideModal.Content>
      <Text theme={TextPrimaryTheme} size="l">
        {i18n.t('Scheduling text')}
      </Text>
    </SideModal.Content>

    <SideModal.Footer>
      <SideModal.FooterActions>
        <Button theme={ButtonPrimaryTheme}>{i18n.t('Save')}</Button>
        <SideModal.Close asChild>
          <Button theme={ButtonSecondaryTheme}>{i18n.t('Cancel')}</Button>
        </SideModal.Close>
      </SideModal.FooterActions>
    </SideModal.Footer>
  </SideModal.Dialog>
);

const renderSideModal = (props: SideModalRootProps) => {
  const [, setArgs] = useArgs();

  const handleOpenChange: SideModalRootProps['onOpenChange'] = (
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

      <SideModal.Root {...props} onOpenChange={handleOpenChange} />
    </>
  );
};

const meta = {
  title: 'Components/SideModal',
  parameters: {
    ...CanvasCentered,
    docs: {
      source: { code: USAGE, language: 'jsx' },
    },
  },
  component: SideModal.Root,
  argTypes: {
    isOpen: { control: 'boolean' },
    children: { table: { disable: true } },
    theme: {
      control: 'select',
      options: Object.keys(themeMap),
      mapping: themeMap,
    },
  },
  args: {
    theme: SideModalTheme,
    isOpen: false,
    onOpenChange: action('onOpenChange'),
    children: DIALOG,
  },
  render: renderSideModal,
} satisfies Meta<typeof SideModal.Root>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

const LINES_COUNT = 60;

export const LongContent: Story = {
  args: {
    children: (
      <SideModal.Dialog aria-label={i18n.t('Long text')}>
        <SideModal.CloseCrossButton aria-label={i18n.t('Close')} />

        <SideModal.Content>
          {Array.from({ length: LINES_COUNT }, (_, index) => (
            <Text
              key={index}
              theme={TextPrimaryTheme}
              size="l"
              style={{ display: 'block' }}
            >
              {i18n.t('Scheduling text')}
            </Text>
          ))}
        </SideModal.Content>
      </SideModal.Dialog>
    ),
  },
};

const NestedWindow = () => {
  const [isOpen, setIsOpen] = useState(false);

  const handleOpenChange = (nextIsOpen: boolean) => setIsOpen(nextIsOpen);

  return (
    <>
      <Button theme={ButtonPrimaryTheme} onClick={() => setIsOpen(true)}>
        {i18n.t('Open window')}
      </Button>

      <Modal.Root
        theme={ModalSmallTheme}
        isOpen={isOpen}
        onOpenChange={handleOpenChange}
      >
        <Modal.Dialog>
          <Modal.Header>
            <Modal.HeaderTitle>{i18n.t('New task')}</Modal.HeaderTitle>
            <Modal.CloseCrossButton aria-label={i18n.t('Close')} />
          </Modal.Header>

          <Modal.Description>{i18n.t('Modal description')}</Modal.Description>
        </Modal.Dialog>
      </Modal.Root>
    </>
  );
};

export const NestedModal: Story = {
  args: {
    children: (
      <SideModal.Dialog aria-label={i18n.t('Scheduling')}>
        <SideModal.CloseCrossButton aria-label={i18n.t('Close')} />

        <SideModal.Content>
          <NestedWindow />
        </SideModal.Content>
      </SideModal.Dialog>
    ),
  },
};

export const SideModalThemed: Story = {
  tags: ['!dev'],
  args: { theme: SideModalTheme },
};
