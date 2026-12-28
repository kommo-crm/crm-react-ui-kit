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
  ErrorModalTheme,
  type ErrorModalRootProps,
  showErrorModal,
} from '..';

const themeMap = {
  ErrorModalTheme,
};

const USAGE = `
import { useState } from 'react';
import {
  Button,
  ButtonNeutralTheme,
  ButtonPrimaryTheme,
} from '@kommo-crm/crm-react-ui-kit/Button';
import { ErrorModal, ErrorModalTheme } from '@kommo-crm/crm-react-ui-kit/ErrorModal';

function App() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button theme={ButtonPrimaryTheme} onClick={() => setIsOpen(true)}>
        ${i18n.t('Open window')}
      </Button>

      <ErrorModal.Root
        theme={ErrorModalTheme}
        isOpen={isOpen}
        onOpenChange={setIsOpen}
      >
        <ErrorModal.Dialog>
          <ErrorModal.Header>
            <ErrorModal.HeaderTitle>${i18n.t('Something went wrong')}</ErrorModal.HeaderTitle>
            <ErrorModal.CloseCrossButton aria-label="${i18n.t('Close')}" />
          </ErrorModal.Header>

          <ErrorModal.Footer>
            <ErrorModal.FooterActions>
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
      ${i18n.t('Open window')}
    </Button>
  );
}
`;

const DIALOG = (
  <ErrorModal.Dialog>
    <ErrorModal.Header>
      <ErrorModal.HeaderTitle>
        {i18n.t('Something went wrong')}
      </ErrorModal.HeaderTitle>
      <ErrorModal.CloseCrossButton aria-label={i18n.t('Close')} />
    </ErrorModal.Header>

    <ErrorModal.Footer>
      <ErrorModal.FooterActions>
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
  title: 'Components/ErrorModal',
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
    theme: {
      control: 'select',
      options: Object.keys(themeMap),
      mapping: themeMap,
    },
  },
  args: {
    theme: ErrorModalTheme,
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
      {i18n.t('Open window')}
    </Button>
  ),
};

export const ErrorModalThemed: Story = {
  tags: ['!dev'],
  args: { theme: ErrorModalTheme },
};
