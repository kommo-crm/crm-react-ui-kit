import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { action } from '@storybook/addon-actions';
import { useArgs } from '@storybook/preview-api';

import { CanvasCentered } from '@storybook-utils/constants';

import { i18n } from '@i18n';

import { Button, ButtonPrimaryTheme } from '@ui-kit/components/Button';

import {
  AlertModal,
  AlertModalTheme,
  type AlertModalRootProps,
  showAlertModal,
} from '..';

const themeMap = {
  AlertModalTheme,
};

const USAGE = `
import { useState } from 'react';
import { Button, ButtonPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/Button';
import { AlertModal, AlertModalTheme } from '@kommo-crm/crm-react-ui-kit/AlertModal';

function App() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button theme={ButtonPrimaryTheme} onClick={() => setIsOpen(true)}>
        ${i18n.t('Open window')}
      </Button>

      <AlertModal.Root
        theme={AlertModalTheme}
        isOpen={isOpen}
        onOpenChange={setIsOpen}
      >
        <AlertModal.Dialog>
          <AlertModal.Header>
            <AlertModal.HeaderTitle>${i18n.t('The new menu is on')}</AlertModal.HeaderTitle>
            <AlertModal.CloseCrossButton aria-label="${i18n.t('Close')}" />
          </AlertModal.Header>

          <AlertModal.Description>
            ${i18n.t('The new menu text')}
          </AlertModal.Description>

          <AlertModal.Footer>
            <AlertModal.FooterActions>
              <AlertModal.Close asChild>
                <Button theme={ButtonPrimaryTheme}>${i18n.t('Got it')}</Button>
              </AlertModal.Close>
            </AlertModal.FooterActions>
          </AlertModal.Footer>
        </AlertModal.Dialog>
      </AlertModal.Root>
    </>
  );
}
`;

const METHOD_USAGE = `
import { Button, ButtonPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/Button';
import { showAlertModal } from '@kommo-crm/crm-react-ui-kit/AlertModal';

function App() {
  const handleClick = () => {
    showAlertModal({
      title: '${i18n.t('The new menu is on')}',
      description: '${i18n.t('The new menu text')}',
      acceptText: '${i18n.t('Got it')}',
      closeLabel: '${i18n.t('Close')}',
    });
  };

  return (
    <Button theme={ButtonPrimaryTheme} onClick={handleClick}>
      ${i18n.t('Open window')}
    </Button>
  );
}
`;

const DIALOG = (
  <AlertModal.Dialog>
    <AlertModal.Header>
      <AlertModal.HeaderTitle>
        {i18n.t('The new menu is on')}
      </AlertModal.HeaderTitle>
      <AlertModal.CloseCrossButton aria-label={i18n.t('Close')} />
    </AlertModal.Header>

    <AlertModal.Description>
      {i18n.t('The new menu text')}
    </AlertModal.Description>

    <AlertModal.Footer>
      <AlertModal.FooterActions>
        <AlertModal.Close asChild>
          <Button theme={ButtonPrimaryTheme}>{i18n.t('Got it')}</Button>
        </AlertModal.Close>
      </AlertModal.FooterActions>
    </AlertModal.Footer>
  </AlertModal.Dialog>
);

const renderAlertModal = (props: AlertModalRootProps) => {
  const [, setArgs] = useArgs();

  const handleOpenChange: AlertModalRootProps['onOpenChange'] = (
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

      <AlertModal.Root {...props} onOpenChange={handleOpenChange} />
    </>
  );
};

const meta = {
  title: 'Components/AlertModal',
  parameters: {
    ...CanvasCentered,
    docs: {
      source: { code: USAGE, language: 'jsx' },
    },
  },
  component: AlertModal.Root,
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
    theme: AlertModalTheme,
    isOpen: false,
    onOpenChange: action('onOpenChange'),
    children: DIALOG,
  },
  render: renderAlertModal,
} satisfies Meta<typeof AlertModal.Root>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Method: Story = {
  parameters: {
    docs: {
      source: { code: METHOD_USAGE, language: 'jsx' },
    },
  },
  render: () => (
    <Button
      theme={ButtonPrimaryTheme}
      onClick={() => {
        void showAlertModal({
          title: i18n.t('The new menu is on'),
          description: i18n.t('The new menu text'),
          acceptText: i18n.t('Got it'),
          closeLabel: i18n.t('Close'),
        });
      }}
    >
      {i18n.t('Open window')}
    </Button>
  ),
};

export const AlertModalThemed: Story = {
  tags: ['!dev'],
  args: { theme: AlertModalTheme },
};
