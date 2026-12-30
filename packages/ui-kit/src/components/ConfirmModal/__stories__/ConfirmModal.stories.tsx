import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { action } from '@storybook/addon-actions';
import { useArgs } from '@storybook/preview-api';

import { CanvasCentered } from '@storybook-utils/constants';

import { i18n } from '@i18n';

import { showModal } from '@ui-kit/components/BaseModal';
import {
  Button,
  ButtonDangerPrimaryTheme,
  ButtonPrimaryTheme,
  ButtonSecondaryTheme,
} from '@ui-kit/components/Button';

import {
  ConfirmModal,
  ConfirmModalCrossCloseButtonTheme,
  ConfirmModalDescriptionTheme,
  ConfirmModalDialogTheme,
  ConfirmModalFooterActionsTheme,
  ConfirmModalFooterTheme,
  ConfirmModalHeaderTheme,
  ConfirmModalTitleTheme,
  type ConfirmModalProps,
} from '..';

const USAGE = `
import { useState } from 'react';
import { Button, ButtonPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/Button';
import { ConfirmModal } from '@kommo-crm/crm-react-ui-kit/ConfirmModal';

function App() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button theme={ButtonPrimaryTheme} onClick={() => setIsOpen(true)}>
        ${i18n.t('Open window')}
      </Button>

      <ConfirmModal
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        title="${i18n.t('Delete the pipeline?')}"
        description="${i18n.t('All 24 leads will move to the archive.')}"
        acceptText="${i18n.t('Delete')}"
        cancelText="${i18n.t('Cancel')}"
        closeLabel="${i18n.t('Close')}"
        isDanger
      />
    </>
  );
}
`;

const PARTS_USAGE = `
import { useState } from 'react';
import {
  Button,
  ButtonDangerPrimaryTheme,
  ButtonPrimaryTheme,
  ButtonSecondaryTheme,
} from '@kommo-crm/crm-react-ui-kit/Button';
import {
  ConfirmModal,
  ConfirmModalCrossCloseButtonTheme,
  ConfirmModalDescriptionTheme,
  ConfirmModalDialogTheme,
  ConfirmModalFooterActionsTheme,
  ConfirmModalFooterTheme,
  ConfirmModalHeaderTheme,
  ConfirmModalTitleTheme,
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
            <ConfirmModal.Title theme={ConfirmModalTitleTheme}>
              ${i18n.t('Delete the pipeline?')}
            </ConfirmModal.Title>
            <ConfirmModal.CrossCloseButton
              theme={ConfirmModalCrossCloseButtonTheme}
              aria-label="${i18n.t('Close')}"
            />
          </ConfirmModal.Header>

          <ConfirmModal.Description theme={ConfirmModalDescriptionTheme}>
            ${i18n.t('All 24 leads will move to the archive.')}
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
import { showModal } from '@kommo-crm/crm-react-ui-kit/BaseModal';
import { Button, ButtonPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/Button';
import { ConfirmModal } from '@kommo-crm/crm-react-ui-kit/ConfirmModal';

function App() {
  const handleClick = () => {
    showModal(ConfirmModal, {
      title: '${i18n.t('Delete the pipeline?')}',
      description: '${i18n.t('All 24 leads will move to the archive.')}',
      acceptText: '${i18n.t('Delete')}',
      cancelText: '${i18n.t('Cancel')}',
      closeLabel: '${i18n.t('Close')}',
      isDanger: true,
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
  <ConfirmModal.Dialog theme={ConfirmModalDialogTheme}>
    <ConfirmModal.Header theme={ConfirmModalHeaderTheme}>
      <ConfirmModal.Title theme={ConfirmModalTitleTheme}>
        {i18n.t('Delete the pipeline?')}
      </ConfirmModal.Title>
      <ConfirmModal.CrossCloseButton
        theme={ConfirmModalCrossCloseButtonTheme}
        aria-label={i18n.t('Close')}
      />
    </ConfirmModal.Header>

    <ConfirmModal.Description theme={ConfirmModalDescriptionTheme}>
      {i18n.t('All 24 leads will move to the archive.')}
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

const renderConfirmModal = (props: ConfirmModalProps) => {
  const [, setArgs] = useArgs();

  const handleOpenChange: ConfirmModalProps['onOpenChange'] = (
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

      <ConfirmModal {...props} onOpenChange={handleOpenChange} />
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
  component: ConfirmModal,
  argTypes: {
    isOpen: { control: 'boolean' },
    title: { control: 'text' },
    description: { control: 'text' },
    dialogTheme: { control: false },
  },
  args: {
    isOpen: false,
    onOpenChange: action('onOpenChange'),
    title: i18n.t('Delete the pipeline?'),
    description: i18n.t('All 24 leads will move to the archive.'),
    acceptText: i18n.t('Delete'),
    cancelText: i18n.t('Cancel'),
    closeLabel: i18n.t('Close'),
    isDanger: true,
    onAccept: action('onAccept'),
  },
  render: renderConfirmModal,
} satisfies Meta<typeof ConfirmModal>;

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

      <ConfirmModal.Root isOpen={isOpen} onOpenChange={handleOpenChange}>
        {PARTS}
      </ConfirmModal.Root>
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
        void showModal(ConfirmModal, {
          title: i18n.t('Delete the pipeline?'),
          description: i18n.t('All 24 leads will move to the archive.'),
          acceptText: i18n.t('Delete'),
          cancelText: i18n.t('Cancel'),
          closeLabel: i18n.t('Close'),
          isDanger: true,
        });
      }}
    >
      showModal
    </Button>
  ),
};
