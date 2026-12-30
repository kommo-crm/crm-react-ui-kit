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
  ErrorModal,
  ErrorModalCrossCloseButtonTheme,
  ErrorModalDialogTheme,
  ErrorModalFooterActionsTheme,
  ErrorModalFooterTheme,
  ErrorModalHeaderTheme,
  ErrorModalTitleTheme,
  type ErrorModalProps,
} from '..';

const USAGE = `
import { useState } from 'react';
import { Button, ButtonPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/Button';
import { ErrorModal } from '@kommo-crm/crm-react-ui-kit/ErrorModal';

function App() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button theme={ButtonPrimaryTheme} onClick={() => setIsOpen(true)}>
        ${i18n.t('Open window')}
      </Button>

      <ErrorModal
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        title="${i18n.t('Oops! Something went wrong')}"
        closeLabel="${i18n.t('Close')}"
        actionText="${i18n.t('Try again')}"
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
  ErrorModal,
  ErrorModalCrossCloseButtonTheme,
  ErrorModalDialogTheme,
  ErrorModalFooterActionsTheme,
  ErrorModalFooterTheme,
  ErrorModalHeaderTheme,
  ErrorModalTitleTheme,
} from '@kommo-crm/crm-react-ui-kit/ErrorModal';

function App() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button theme={ButtonPrimaryTheme} onClick={() => setIsOpen(true)}>
        ${i18n.t('Open window')}
      </Button>

      <ErrorModal.Root isOpen={isOpen} onOpenChange={setIsOpen}>
        <ErrorModal.Dialog theme={ErrorModalDialogTheme}>
          <ErrorModal.Header theme={ErrorModalHeaderTheme}>
            <ErrorModal.Title theme={ErrorModalTitleTheme}>
              ${i18n.t('Oops! Something went wrong')}
            </ErrorModal.Title>
            <ErrorModal.CrossCloseButton
              theme={ErrorModalCrossCloseButtonTheme}
              aria-label="${i18n.t('Close')}"
            />
          </ErrorModal.Header>

          <ErrorModal.Footer theme={ErrorModalFooterTheme}>
            <ErrorModal.FooterActions theme={ErrorModalFooterActionsTheme}>
              <Button theme={ButtonNeutralTheme}>${i18n.t('Try again')}</Button>
            </ErrorModal.FooterActions>
          </ErrorModal.Footer>
        </ErrorModal.Dialog>
      </ErrorModal.Root>
    </>
  );
}
`;

const METHOD_USAGE = `
import { showModal } from '@kommo-crm/crm-react-ui-kit/BaseModal';
import { Button, ButtonPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/Button';
import { ErrorModal } from '@kommo-crm/crm-react-ui-kit/ErrorModal';

function App() {
  const handleClick = () => {
    showModal(ErrorModal, {
      title: '${i18n.t('Oops! Something went wrong')}',
      closeLabel: '${i18n.t('Close')}',
      actionText: '${i18n.t('Try again')}',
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
  <ErrorModal.Dialog theme={ErrorModalDialogTheme}>
    <ErrorModal.Header theme={ErrorModalHeaderTheme}>
      <ErrorModal.Title theme={ErrorModalTitleTheme}>
        {i18n.t('Oops! Something went wrong')}
      </ErrorModal.Title>
      <ErrorModal.CrossCloseButton
        theme={ErrorModalCrossCloseButtonTheme}
        aria-label={i18n.t('Close')}
      />
    </ErrorModal.Header>

    <ErrorModal.Footer theme={ErrorModalFooterTheme}>
      <ErrorModal.FooterActions theme={ErrorModalFooterActionsTheme}>
        <Button theme={ButtonNeutralTheme}>{i18n.t('Try again')}</Button>
      </ErrorModal.FooterActions>
    </ErrorModal.Footer>
  </ErrorModal.Dialog>
);

const renderErrorModal = (props: ErrorModalProps) => {
  const [, setArgs] = useArgs();

  const handleOpenChange: ErrorModalProps['onOpenChange'] = (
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

      <ErrorModal {...props} onOpenChange={handleOpenChange} />
    </>
  );
};

const meta = {
  title: 'Modals/ErrorModal',
  parameters: {
    ...CanvasCentered,
    docs: {
      source: { code: USAGE, language: 'jsx' },
    },
  },
  component: ErrorModal,
  argTypes: {
    isOpen: { control: 'boolean' },
    title: { control: 'text' },
    description: { control: 'text' },
    dialogTheme: { control: false },
  },
  args: {
    isOpen: false,
    onOpenChange: action('onOpenChange'),
    title: i18n.t('Oops! Something went wrong'),
    closeLabel: i18n.t('Close'),
    actionText: i18n.t('Try again'),
    onAction: action('onAction'),
  },
  render: renderErrorModal,
} satisfies Meta<typeof ErrorModal>;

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

      <ErrorModal.Root isOpen={isOpen} onOpenChange={handleOpenChange}>
        {PARTS}
      </ErrorModal.Root>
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
        void showModal(ErrorModal, {
          title: i18n.t('Oops! Something went wrong'),
          closeLabel: i18n.t('Close'),
          actionText: i18n.t('Try again'),
        });
      }}
    >
      showModal
    </Button>
  ),
};
