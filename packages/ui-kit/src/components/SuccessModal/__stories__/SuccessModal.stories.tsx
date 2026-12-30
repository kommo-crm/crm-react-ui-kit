import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { action } from '@storybook/addon-actions';
import { useArgs } from '@storybook/preview-api';

import { CanvasCentered } from '@storybook-utils/constants';

import { i18n } from '@i18n';

import { showModal } from '@ui-kit/components/BaseModal';
import {
  Button,
  ButtonNeutralTheme,
  ButtonPrimaryTheme,
} from '@ui-kit/components/Button';

import {
  SuccessModal,
  SuccessModalCrossCloseButtonTheme,
  SuccessModalContentTheme,
  SuccessModalDescriptionTheme,
  SuccessModalDialogTheme,
  SuccessModalFooterActionsTheme,
  SuccessModalFooterTheme,
  SuccessModalHeaderTheme,
  SuccessModalTitleTheme,
  type SuccessModalProps,
} from '..';

const USAGE = `
import { useState } from 'react';
import { Button, ButtonPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/Button';
import { SuccessModal } from '@kommo-crm/crm-react-ui-kit/SuccessModal';

function App() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button theme={ButtonPrimaryTheme} onClick={() => setIsOpen(true)}>
        ${i18n.t('Open window')}
      </Button>

      <SuccessModal
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        title="${i18n.t('Successfully submitted')}"
        description="${i18n.t('The bot will start in a minute.')}"
        closeLabel="${i18n.t('Close')}"
        actionText="${i18n.t('Go to Salesbot')}"
      />
    </>
  );
}
`;

const PARTS_USAGE = `
import { useState } from 'react';
import {
  Button,
  ButtonNeutralTheme,
  ButtonPrimaryTheme,
} from '@kommo-crm/crm-react-ui-kit/Button';
import {
  SuccessModal,
  SuccessModalCrossCloseButtonTheme,
  SuccessModalContentTheme,
  SuccessModalDescriptionTheme,
  SuccessModalDialogTheme,
  SuccessModalFooterActionsTheme,
  SuccessModalFooterTheme,
  SuccessModalHeaderTheme,
  SuccessModalTitleTheme,
} from '@kommo-crm/crm-react-ui-kit/SuccessModal';

function App() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button theme={ButtonPrimaryTheme} onClick={() => setIsOpen(true)}>
        ${i18n.t('Open window')}
      </Button>

      <SuccessModal.Root isOpen={isOpen} onOpenChange={setIsOpen}>
        <SuccessModal.Dialog theme={SuccessModalDialogTheme}>
          <SuccessModal.Header theme={SuccessModalHeaderTheme}>
            <SuccessModal.CrossCloseButton
              theme={SuccessModalCrossCloseButtonTheme}
              aria-label="${i18n.t('Close')}"
            />
          </SuccessModal.Header>

          <SuccessModal.Content theme={SuccessModalContentTheme}>
            <SuccessModal.Title theme={SuccessModalTitleTheme}>
              ${i18n.t('Successfully submitted')}
            </SuccessModal.Title>
            <SuccessModal.Description theme={SuccessModalDescriptionTheme}>
              ${i18n.t('The bot will start in a minute.')}
            </SuccessModal.Description>
          </SuccessModal.Content>

          <SuccessModal.Footer theme={SuccessModalFooterTheme}>
            <SuccessModal.FooterActions theme={SuccessModalFooterActionsTheme}>
              <Button theme={ButtonNeutralTheme}>${i18n.t('Go to Salesbot')}</Button>
            </SuccessModal.FooterActions>
          </SuccessModal.Footer>
        </SuccessModal.Dialog>
      </SuccessModal.Root>
    </>
  );
}
`;

const METHOD_USAGE = `
import { showModal } from '@kommo-crm/crm-react-ui-kit/BaseModal';
import { Button, ButtonPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/Button';
import { SuccessModal } from '@kommo-crm/crm-react-ui-kit/SuccessModal';

function App() {
  const handleClick = () => {
    showModal(SuccessModal, {
      title: '${i18n.t('Successfully submitted')}',
      description: '${i18n.t('The bot will start in a minute.')}',
      closeLabel: '${i18n.t('Close')}',
      actionText: '${i18n.t('Go to Salesbot')}',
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
  <SuccessModal.Dialog theme={SuccessModalDialogTheme}>
    <SuccessModal.Header theme={SuccessModalHeaderTheme}>
      <SuccessModal.CrossCloseButton
        theme={SuccessModalCrossCloseButtonTheme}
        aria-label={i18n.t('Close')}
      />
    </SuccessModal.Header>

    <SuccessModal.Content theme={SuccessModalContentTheme}>
      <SuccessModal.Title theme={SuccessModalTitleTheme}>
        {i18n.t('Successfully submitted')}
      </SuccessModal.Title>
      <SuccessModal.Description theme={SuccessModalDescriptionTheme}>
        {i18n.t('The bot will start in a minute.')}
      </SuccessModal.Description>
    </SuccessModal.Content>

    <SuccessModal.Footer theme={SuccessModalFooterTheme}>
      <SuccessModal.FooterActions theme={SuccessModalFooterActionsTheme}>
        <Button theme={ButtonNeutralTheme}>{i18n.t('Go to Salesbot')}</Button>
      </SuccessModal.FooterActions>
    </SuccessModal.Footer>
  </SuccessModal.Dialog>
);

const renderSuccessModal = (props: SuccessModalProps) => {
  const [, setArgs] = useArgs();

  const handleOpenChange: SuccessModalProps['onOpenChange'] = (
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

      <SuccessModal {...props} onOpenChange={handleOpenChange} />
    </>
  );
};

const meta = {
  title: 'Modals/SuccessModal',
  parameters: {
    ...CanvasCentered,
    docs: {
      source: { code: USAGE, language: 'jsx' },
    },
  },
  component: SuccessModal,
  argTypes: {
    isOpen: { control: 'boolean' },
    title: { control: 'text' },
    description: { control: 'text' },
    dialogTheme: { control: false },
  },
  args: {
    isOpen: false,
    onOpenChange: action('onOpenChange'),
    title: i18n.t('Successfully submitted'),
    description: i18n.t('The bot will start in a minute.'),
    closeLabel: i18n.t('Close'),
    actionText: i18n.t('Go to Salesbot'),
    onAction: action('onAction'),
  },
  render: renderSuccessModal,
} satisfies Meta<typeof SuccessModal>;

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

      <SuccessModal.Root isOpen={isOpen} onOpenChange={handleOpenChange}>
        {PARTS}
      </SuccessModal.Root>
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
        void showModal(SuccessModal, {
          title: i18n.t('Successfully submitted'),
          description: i18n.t('The bot will start in a minute.'),
          closeLabel: i18n.t('Close'),
          actionText: i18n.t('Go to Salesbot'),
        });
      }}
    >
      showModal
    </Button>
  ),
};
