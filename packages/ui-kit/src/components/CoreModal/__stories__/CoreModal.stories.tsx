import React from 'react';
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
import { Text, TextPrimaryTheme } from '@ui-kit/components/Text';

import { CoreModal, type CoreModalRootProps } from '..';

const USAGE = `
import { useState } from 'react';
import {
  Button,
  ButtonPrimaryTheme,
  ButtonSecondaryTheme,
} from '@kommo-crm/crm-react-ui-kit/Button';
import { CoreModal } from '@kommo-crm/crm-react-ui-kit/CoreModal';
import { Text, TextPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/Text';

const overlayStyle = {
  position: 'fixed',
  inset: 0,
  zIndex: 1000,
  display: 'flex',
  boxSizing: 'border-box',
  padding: '65px 16px',
  overflowY: 'auto',
  backgroundColor: 'var(--crm-ui-kit-palette-modal-overlay-background-color)',
};

const dialogStyle = {
  boxSizing: 'border-box',
  width: 500,
  maxWidth: '100%',
  margin: 'auto',
  padding: 32,
  backgroundColor: 'var(--crm-ui-kit-palette-background-primary)',
  borderRadius: 'var(--crm-ui-kit-border-radius-default)',
  boxShadow: 'var(--crm-ui-kit-palette-modal-box-shadow)',
  outline: 'none',
};

function App() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button theme={ButtonPrimaryTheme} onClick={() => setIsOpen(true)}>
        ${i18n.t('Open window')}
      </Button>

      <CoreModal.Root isOpen={isOpen} onOpenChange={setIsOpen}>
        <CoreModal.Portal>
          <CoreModal.Overlay style={overlayStyle}>
            <CoreModal.Dialog style={dialogStyle}>
              <CoreModal.Title style={{ margin: 0 }}>
                <Text theme={TextPrimaryTheme} size="xl">
                  ${i18n.t('Import contacts')}
                </Text>
              </CoreModal.Title>

              <CoreModal.Description style={{ marginBottom: 20 }}>
                <Text theme={TextPrimaryTheme} size="l">
                  ${i18n.t('Upload a file, match the columns and check the result.')}
                </Text>
              </CoreModal.Description>

              <CoreModal.Close asChild>
                <Button theme={ButtonSecondaryTheme}>${i18n.t('Close')}</Button>
              </CoreModal.Close>
            </CoreModal.Dialog>
          </CoreModal.Overlay>
        </CoreModal.Portal>
      </CoreModal.Root>
    </>
  );
}
`;

const OVERLAY_STYLE: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  zIndex: 1000,
  display: 'flex',
  boxSizing: 'border-box',
  padding: '65px 16px',
  overflowY: 'auto',
  backgroundColor: 'var(--crm-ui-kit-palette-modal-overlay-background-color)',
};

const DIALOG_STYLE: React.CSSProperties = {
  boxSizing: 'border-box',
  width: 500,
  maxWidth: '100%',
  margin: 'auto',
  padding: 32,
  backgroundColor: 'var(--crm-ui-kit-palette-background-primary)',
  borderRadius: 'var(--crm-ui-kit-border-radius-default)',
  boxShadow: 'var(--crm-ui-kit-palette-modal-box-shadow)',
  outline: 'none',
};

const PORTAL = (
  <CoreModal.Portal>
    <CoreModal.Overlay style={OVERLAY_STYLE}>
      <CoreModal.Dialog style={DIALOG_STYLE}>
        <CoreModal.Title style={{ margin: 0 }}>
          <Text theme={TextPrimaryTheme} size="xl">
            {i18n.t('Import contacts')}
          </Text>
        </CoreModal.Title>

        <CoreModal.Description style={{ marginBottom: 20 }}>
          <Text theme={TextPrimaryTheme} size="l">
            {i18n.t('Upload a file, match the columns and check the result.')}
          </Text>
        </CoreModal.Description>

        <CoreModal.Close asChild>
          <Button theme={ButtonSecondaryTheme}>{i18n.t('Close')}</Button>
        </CoreModal.Close>
      </CoreModal.Dialog>
    </CoreModal.Overlay>
  </CoreModal.Portal>
);

const renderCoreModal = (props: CoreModalRootProps) => {
  const [, setArgs] = useArgs();

  const handleOpenChange: CoreModalRootProps['onOpenChange'] = (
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

      <CoreModal.Root {...props} onOpenChange={handleOpenChange} />
    </>
  );
};

const meta = {
  title: 'Modals/CoreModal',
  parameters: {
    ...CanvasCentered,
    docs: {
      source: { code: USAGE, language: 'jsx' },
    },
  },
  component: CoreModal.Root,
  argTypes: {
    isOpen: { control: 'boolean' },
    children: { table: { disable: true } },
  },
  args: {
    isOpen: false,
    onOpenChange: action('onOpenChange'),
    children: PORTAL,
  },
  render: renderCoreModal,
} satisfies Meta<typeof CoreModal.Root>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
