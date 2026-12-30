import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { action } from '@storybook/addon-actions';
import { useArgs } from '@storybook/preview-api';

import { CanvasCentered } from '@storybook-utils/constants';

import { i18n } from '@i18n';

import { showModal } from '@ui-kit/components/BaseModal';
import { Button, ButtonPrimaryTheme } from '@ui-kit/components/Button';

import {
  AlertModal,
  AlertModalCrossCloseButtonTheme,
  AlertModalDescriptionTheme,
  AlertModalDialogTheme,
  AlertModalFooterActionsTheme,
  AlertModalFooterTheme,
  AlertModalHeaderTheme,
  AlertModalTitleTheme,
  type AlertModalProps,
} from '..';

const USAGE = `
import { useState } from 'react';
import { Button, ButtonPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/Button';
import { AlertModal } from '@kommo-crm/crm-react-ui-kit/AlertModal';

function App() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button theme={ButtonPrimaryTheme} onClick={() => setIsOpen(true)}>
        ${i18n.t('Open window')}
      </Button>

      <AlertModal
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        title="${i18n.t('The new menu is on')}"
        description="${i18n.t('You can switch back to the classic menu at any time.')}"
        acceptText="${i18n.t('Got it')}"
        closeLabel="${i18n.t('Close')}"
      />
    </>
  );
}
`;

const PARTS_USAGE = `
import { useState } from 'react';
import { Button, ButtonPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/Button';
import {
  AlertModal,
  AlertModalCrossCloseButtonTheme,
  AlertModalDescriptionTheme,
  AlertModalDialogTheme,
  AlertModalFooterActionsTheme,
  AlertModalFooterTheme,
  AlertModalHeaderTheme,
  AlertModalTitleTheme,
} from '@kommo-crm/crm-react-ui-kit/AlertModal';

function App() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button theme={ButtonPrimaryTheme} onClick={() => setIsOpen(true)}>
        ${i18n.t('Open window')}
      </Button>

      <AlertModal.Root isOpen={isOpen} onOpenChange={setIsOpen}>
        <AlertModal.Dialog theme={AlertModalDialogTheme}>
          <AlertModal.Header theme={AlertModalHeaderTheme}>
            <AlertModal.Title theme={AlertModalTitleTheme}>
              ${i18n.t('The new menu is on')}
            </AlertModal.Title>
            <AlertModal.CrossCloseButton
              theme={AlertModalCrossCloseButtonTheme}
              aria-label="${i18n.t('Close')}"
            />
          </AlertModal.Header>

          <AlertModal.Description theme={AlertModalDescriptionTheme}>
            ${i18n.t('You can switch back to the classic menu at any time.')}
          </AlertModal.Description>

          <AlertModal.Footer theme={AlertModalFooterTheme}>
            <AlertModal.FooterActions theme={AlertModalFooterActionsTheme}>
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
import { showModal } from '@kommo-crm/crm-react-ui-kit/BaseModal';
import { Button, ButtonPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/Button';
import { AlertModal } from '@kommo-crm/crm-react-ui-kit/AlertModal';

function App() {
  const handleClick = () => {
    showModal(AlertModal, {
      title: '${i18n.t('The new menu is on')}',
      description: '${i18n.t('You can switch back to the classic menu at any time.')}',
      acceptText: '${i18n.t('Got it')}',
      closeLabel: '${i18n.t('Close')}',
    });
  };

  return (
    <Button theme={ButtonPrimaryTheme} onClick={handleClick}>
      showModal
    </Button>
  );
}
`;

const PARTS = (
  <AlertModal.Dialog theme={AlertModalDialogTheme}>
    <AlertModal.Header theme={AlertModalHeaderTheme}>
      <AlertModal.Title theme={AlertModalTitleTheme}>
        {i18n.t('The new menu is on')}
      </AlertModal.Title>
      <AlertModal.CrossCloseButton
        theme={AlertModalCrossCloseButtonTheme}
        aria-label={i18n.t('Close')}
      />
    </AlertModal.Header>

    <AlertModal.Description theme={AlertModalDescriptionTheme}>
      {i18n.t('You can switch back to the classic menu at any time.')}
    </AlertModal.Description>

    <AlertModal.Footer theme={AlertModalFooterTheme}>
      <AlertModal.FooterActions theme={AlertModalFooterActionsTheme}>
        <AlertModal.Close asChild>
          <Button theme={ButtonPrimaryTheme}>{i18n.t('Got it')}</Button>
        </AlertModal.Close>
      </AlertModal.FooterActions>
    </AlertModal.Footer>
  </AlertModal.Dialog>
);

const renderAlertModal = (props: AlertModalProps) => {
  const [, setArgs] = useArgs();

  const handleOpenChange: AlertModalProps['onOpenChange'] = (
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

      <AlertModal {...props} onOpenChange={handleOpenChange} />
    </>
  );
};

const meta = {
  title: 'Modals/AlertModal',
  parameters: {
    ...CanvasCentered,
    docs: {
      source: { code: USAGE, language: 'jsx' },
    },
  },
  component: AlertModal,
  argTypes: {
    isOpen: { control: 'boolean' },
    title: { control: 'text' },
    description: { control: 'text' },
    dialogTheme: { control: false },
  },
  args: {
    isOpen: false,
    onOpenChange: action('onOpenChange'),
    title: i18n.t('The new menu is on'),
    description: i18n.t('You can switch back to the classic menu at any time.'),
    acceptText: i18n.t('Got it'),
    closeLabel: i18n.t('Close'),
  },
  render: renderAlertModal,
} satisfies Meta<typeof AlertModal>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

const WindowOfParts = () => {
  const [isOpen, setIsOpen] = useState(false);

  const handleOpenChange = (nextIsOpen: boolean) => setIsOpen(nextIsOpen);

  return (
    <>
      <Button theme={ButtonPrimaryTheme} onClick={() => setIsOpen(true)}>
        {i18n.t('Open window')}
      </Button>

      <AlertModal.Root isOpen={isOpen} onOpenChange={handleOpenChange}>
        {PARTS}
      </AlertModal.Root>
    </>
  );
};

export const Parts: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      source: { code: PARTS_USAGE, language: 'jsx' },
    },
  },
  render: () => <WindowOfParts />,
};

export const Method: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      source: { code: METHOD_USAGE, language: 'jsx' },
    },
  },
  render: () => (
    <Button
      theme={ButtonPrimaryTheme}
      onClick={() => {
        void showModal(AlertModal, {
          title: i18n.t('The new menu is on'),
          description: i18n.t(
            'You can switch back to the classic menu at any time.'
          ),
          acceptText: i18n.t('Got it'),
          closeLabel: i18n.t('Close'),
        });
      }}
    >
      showModal
    </Button>
  ),
};
