import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { action } from '@storybook/addon-actions';
import { useArgs } from '@storybook/preview-api';

import { CanvasCentered } from '@storybook-utils/constants';

import { i18n } from '@i18n';

import { Button, ButtonPrimaryTheme } from '@ui-kit/components/Button';

import { BaseModal, BaseModalTheme, type BaseModalRootProps } from '..';

const themeMap = {
  BaseModalTheme,
};

const USAGE = `
import { useState } from 'react';
import { Button, ButtonPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/Button';
import { BaseModal, BaseModalTheme } from '@kommo-crm/crm-react-ui-kit/BaseModal';

function App() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button theme={ButtonPrimaryTheme} onClick={() => setIsOpen(true)}>
        ${i18n.t('Open window')}
      </Button>

      <BaseModal.Root
        theme={BaseModalTheme}
        isOpen={isOpen}
        onOpenChange={setIsOpen}
      >
        <BaseModal.Dialog aria-label="${i18n.t('Import contacts')}" />
      </BaseModal.Root>
    </>
  );
}
`;

const DIALOG = <BaseModal.Dialog aria-label={i18n.t('Import contacts')} />;

const renderBaseModal = (props: BaseModalRootProps) => {
  const [, setArgs] = useArgs();

  const handleOpenChange: BaseModalRootProps['onOpenChange'] = (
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

      <BaseModal.Root {...props} onOpenChange={handleOpenChange} />
    </>
  );
};

const meta = {
  title: 'Modals/BaseModal',
  parameters: {
    ...CanvasCentered,
    docs: {
      source: { code: USAGE, language: 'jsx' },
    },
  },
  component: BaseModal.Root,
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
    theme: BaseModalTheme,
    isOpen: false,
    onOpenChange: action('onOpenChange'),
    children: DIALOG,
  },
  render: renderBaseModal,
} satisfies Meta<typeof BaseModal.Root>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const LongContent: Story = {
  args: {
    children: (
      <BaseModal.Dialog aria-label={i18n.t('Import contacts')}>
        <div style={{ height: '150vh' }} />
      </BaseModal.Dialog>
    ),
  },
};

export const Loading: Story = {
  args: {
    children: (
      <BaseModal.Dialog aria-label={i18n.t('Import contacts')} isLoading />
    ),
  },
};

export const BaseModalThemed: Story = {
  tags: ['!dev'],
  args: { theme: BaseModalTheme },
};
