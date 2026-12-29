import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { action } from '@storybook/addon-actions';
import { useArgs } from '@storybook/preview-api';

import { CanvasCentered } from '@storybook-utils/constants';

import { i18n } from '@i18n';

import {
  Button,
  ButtonDangerPrimaryTheme,
  ButtonPrimaryTheme,
  ButtonSecondaryTheme,
} from '@ui-kit/components/Button';

import {
  ConfirmModal,
  ConfirmModalCloseCrossButtonTheme,
  ConfirmModalDescriptionTheme,
  ConfirmModalDialogTheme,
  ConfirmModalFooterActionsTheme,
  ConfirmModalFooterTheme,
  ConfirmModalHeaderTheme,
  ConfirmModalHeaderTitleTheme,
  type ConfirmModalRootProps,
  showConfirmModal,
} from '..';

const USAGE = `
import { useState } from 'react';
import {
  Button,
  ButtonDangerPrimaryTheme,
  ButtonPrimaryTheme,
  ButtonSecondaryTheme,
} from '@kommo-crm/crm-react-ui-kit/Button';
import {
  ConfirmModal,
  ConfirmModalCloseCrossButtonTheme,
  ConfirmModalDescriptionTheme,
  ConfirmModalDialogTheme,
  ConfirmModalFooterActionsTheme,
  ConfirmModalFooterTheme,
  ConfirmModalHeaderTheme,
  ConfirmModalHeaderTitleTheme,
} from '@kommo-crm/crm-react-ui-kit/ConfirmModal';

function App() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button theme={ButtonPrimaryTheme} onClick={() => setIsOpen(true)}>
        ${i18n.t('Open window')}
      </Button>

      <ConfirmModal.Root isOpen={isOpen} onOpenChange={setIsOpen}>
        <ConfirmModal.Dialog theme={ConfirmModalDialogTheme}>
          <ConfirmModal.Header theme={ConfirmModalHeaderTheme}>
            <ConfirmModal.HeaderTitle theme={ConfirmModalHeaderTitleTheme}>
              ${i18n.t('Delete the pipeline?')}
            </ConfirmModal.HeaderTitle>
            <ConfirmModal.CloseCrossButton
              theme={ConfirmModalCloseCrossButtonTheme}
              aria-label="${i18n.t('Close')}"
            />
          </ConfirmModal.Header>

          <ConfirmModal.Description theme={ConfirmModalDescriptionTheme}>
            ${i18n.t('Delete the pipeline text')}
          </ConfirmModal.Description>

          <ConfirmModal.Footer theme={ConfirmModalFooterTheme}>
            <ConfirmModal.FooterActions theme={ConfirmModalFooterActionsTheme}>
              <Button theme={ButtonDangerPrimaryTheme}>${i18n.t('Delete')}</Button>
              <ConfirmModal.Close asChild>
                <Button theme={ButtonSecondaryTheme}>${i18n.t('Cancel')}</Button>
              </ConfirmModal.Close>
            </ConfirmModal.FooterActions>
          </ConfirmModal.Footer>
        </ConfirmModal.Dialog>
      </ConfirmModal.Root>
    </>
  );
}
`;

const METHOD_USAGE = `
import { Button, ButtonPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/Button';
import { showConfirmModal } from '@kommo-crm/crm-react-ui-kit/ConfirmModal';

function App() {
  const handleClick = () => {
    showConfirmModal({
      title: '${i18n.t('Delete the pipeline?')}',
      description: '${i18n.t('Delete the pipeline text')}',
      acceptText: '${i18n.t('Delete')}',
      cancelText: '${i18n.t('Cancel')}',
      closeLabel: '${i18n.t('Close')}',
      isDanger: true,
    });
  };

  return (
    <Button theme={ButtonPrimaryTheme} onClick={handleClick}>
      showConfirmModal
    </Button>
  );
}
`;

const DIALOG = (
  <ConfirmModal.Dialog theme={ConfirmModalDialogTheme}>
    <ConfirmModal.Header theme={ConfirmModalHeaderTheme}>
      <ConfirmModal.HeaderTitle theme={ConfirmModalHeaderTitleTheme}>
        {i18n.t('Delete the pipeline?')}
      </ConfirmModal.HeaderTitle>
      <ConfirmModal.CloseCrossButton
        theme={ConfirmModalCloseCrossButtonTheme}
        aria-label={i18n.t('Close')}
      />
    </ConfirmModal.Header>

    <ConfirmModal.Description theme={ConfirmModalDescriptionTheme}>
      {i18n.t('Delete the pipeline text')}
    </ConfirmModal.Description>

    <ConfirmModal.Footer theme={ConfirmModalFooterTheme}>
      <ConfirmModal.FooterActions theme={ConfirmModalFooterActionsTheme}>
        <Button theme={ButtonDangerPrimaryTheme}>{i18n.t('Delete')}</Button>
        <ConfirmModal.Close asChild>
          <Button theme={ButtonSecondaryTheme}>{i18n.t('Cancel')}</Button>
        </ConfirmModal.Close>
      </ConfirmModal.FooterActions>
    </ConfirmModal.Footer>
  </ConfirmModal.Dialog>
);

const renderConfirmModal = (props: ConfirmModalRootProps) => {
  const [, setArgs] = useArgs();

  const handleOpenChange: ConfirmModalRootProps['onOpenChange'] = (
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

      <ConfirmModal.Root {...props} onOpenChange={handleOpenChange} />
    </>
  );
};

const meta = {
  title: 'Modals/ConfirmModal',
  parameters: {
    ...CanvasCentered,
    docs: {
      source: { code: USAGE, language: 'jsx' },
    },
  },
  component: ConfirmModal.Root,
  argTypes: {
    isOpen: { control: 'boolean' },
    children: { table: { disable: true } },
  },
  args: {
    isOpen: false,
    onOpenChange: action('onOpenChange'),
    children: DIALOG,
  },
  render: renderConfirmModal,
} satisfies Meta<typeof ConfirmModal.Root>;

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
        void showConfirmModal({
          title: i18n.t('Delete the pipeline?'),
          description: i18n.t('Delete the pipeline text'),
          acceptText: i18n.t('Delete'),
          cancelText: i18n.t('Cancel'),
          closeLabel: i18n.t('Close'),
          isDanger: true,
        });
      }}
    >
      showConfirmModal
    </Button>
  ),
};
