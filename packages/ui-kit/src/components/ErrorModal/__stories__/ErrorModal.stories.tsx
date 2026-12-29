import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { action } from '@storybook/addon-actions';
import { useArgs } from '@storybook/preview-api';

import { CanvasCentered } from '@storybook-utils/constants';

import { i18n } from '@i18n';

import {
  Button,
  ButtonNeutralTheme,
  ButtonPrimaryTheme,
} from '@ui-kit/components/Button';

import {
  ErrorModal,
  ErrorModalCloseCrossButtonTheme,
  ErrorModalDialogTheme,
  ErrorModalFooterActionsTheme,
  ErrorModalFooterTheme,
  ErrorModalHeaderTheme,
  ErrorModalHeaderTitleTheme,
  type ErrorModalRootProps,
  showErrorModal,
} from '..';

const USAGE = `
import { useState } from 'react';
import {
  Button,
  ButtonNeutralTheme,
  ButtonPrimaryTheme,
} from '@kommo-crm/crm-react-ui-kit/Button';
import {
  ErrorModal,
  ErrorModalCloseCrossButtonTheme,
  ErrorModalDialogTheme,
  ErrorModalFooterActionsTheme,
  ErrorModalFooterTheme,
  ErrorModalHeaderTheme,
  ErrorModalHeaderTitleTheme,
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
            <ErrorModal.HeaderTitle theme={ErrorModalHeaderTitleTheme}>
              ${i18n.t('Something went wrong')}
            </ErrorModal.HeaderTitle>
            <ErrorModal.CloseCrossButton
              theme={ErrorModalCloseCrossButtonTheme}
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
import { Button, ButtonPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/Button';
import { showErrorModal } from '@kommo-crm/crm-react-ui-kit/ErrorModal';

function App() {
  const handleClick = () => {
    showErrorModal({
      title: '${i18n.t('Something went wrong')}',
      actionText: '${i18n.t('Try again')}',
      closeLabel: '${i18n.t('Close')}',
    });
  };

  return (
    <Button theme={ButtonPrimaryTheme} onClick={handleClick}>
      showErrorModal
    </Button>
  );
}
`;

const DIALOG = (
  <ErrorModal.Dialog theme={ErrorModalDialogTheme}>
    <ErrorModal.Header theme={ErrorModalHeaderTheme}>
      <ErrorModal.HeaderTitle theme={ErrorModalHeaderTitleTheme}>
        {i18n.t('Something went wrong')}
      </ErrorModal.HeaderTitle>
      <ErrorModal.CloseCrossButton
        theme={ErrorModalCloseCrossButtonTheme}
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

const renderErrorModal = (props: ErrorModalRootProps) => {
  const [, setArgs] = useArgs();

  const handleOpenChange: ErrorModalRootProps['onOpenChange'] = (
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

      <ErrorModal.Root {...props} onOpenChange={handleOpenChange} />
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
  component: ErrorModal.Root,
  argTypes: {
    isOpen: { control: 'boolean' },
    children: { table: { disable: true } },
  },
  args: {
    isOpen: false,
    onOpenChange: action('onOpenChange'),
    children: DIALOG,
  },
  render: renderErrorModal,
} satisfies Meta<typeof ErrorModal.Root>;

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
        void showErrorModal({
          title: i18n.t('Something went wrong'),
          actionText: i18n.t('Try again'),
          closeLabel: i18n.t('Close'),
        });
      }}
    >
      showErrorModal
    </Button>
  ),
};
