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
  SuccessModal,
  SuccessModalCloseCrossButtonTheme,
  SuccessModalContentTheme,
  SuccessModalDescriptionTheme,
  SuccessModalDialogTheme,
  SuccessModalFooterActionsTheme,
  SuccessModalFooterTheme,
  SuccessModalHeaderTheme,
  SuccessModalHeaderTitleTheme,
  type SuccessModalRootProps,
  showSuccessModal,
} from '..';

const USAGE = `
import { useState } from 'react';
import {
  Button,
  ButtonNeutralTheme,
  ButtonPrimaryTheme,
} from '@kommo-crm/crm-react-ui-kit/Button';
import {
  SuccessModal,
  SuccessModalCloseCrossButtonTheme,
  SuccessModalContentTheme,
  SuccessModalDescriptionTheme,
  SuccessModalDialogTheme,
  SuccessModalFooterActionsTheme,
  SuccessModalFooterTheme,
  SuccessModalHeaderTheme,
  SuccessModalHeaderTitleTheme,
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
            <SuccessModal.CloseCrossButton
              theme={SuccessModalCloseCrossButtonTheme}
              aria-label="${i18n.t('Close')}"
            />
          </SuccessModal.Header>

          <SuccessModal.Content theme={SuccessModalContentTheme}>
            <SuccessModal.HeaderTitle theme={SuccessModalHeaderTitleTheme}>
              ${i18n.t('Successfully submitted')}
            </SuccessModal.HeaderTitle>
            <SuccessModal.Description theme={SuccessModalDescriptionTheme}>
              ${i18n.t('Successfully submitted text')}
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
import { Button, ButtonPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/Button';
import { showSuccessModal } from '@kommo-crm/crm-react-ui-kit/SuccessModal';

function App() {
  const handleClick = () => {
    showSuccessModal({
      title: '${i18n.t('Successfully submitted')}',
      description: '${i18n.t('Successfully submitted text')}',
      closeLabel: '${i18n.t('Close')}',
    });
  };

  return (
    <Button theme={ButtonPrimaryTheme} onClick={handleClick}>
      showSuccessModal
    </Button>
  );
}
`;

const DIALOG = (
  <SuccessModal.Dialog theme={SuccessModalDialogTheme}>
    <SuccessModal.Header theme={SuccessModalHeaderTheme}>
      <SuccessModal.CloseCrossButton
        theme={SuccessModalCloseCrossButtonTheme}
        aria-label={i18n.t('Close')}
      />
    </SuccessModal.Header>

    <SuccessModal.Content theme={SuccessModalContentTheme}>
      <SuccessModal.HeaderTitle theme={SuccessModalHeaderTitleTheme}>
        {i18n.t('Successfully submitted')}
      </SuccessModal.HeaderTitle>
      <SuccessModal.Description theme={SuccessModalDescriptionTheme}>
        {i18n.t('Successfully submitted text')}
      </SuccessModal.Description>
    </SuccessModal.Content>

    <SuccessModal.Footer theme={SuccessModalFooterTheme}>
      <SuccessModal.FooterActions theme={SuccessModalFooterActionsTheme}>
        <Button theme={ButtonNeutralTheme}>{i18n.t('Go to Salesbot')}</Button>
      </SuccessModal.FooterActions>
    </SuccessModal.Footer>
  </SuccessModal.Dialog>
);

const renderSuccessModal = (props: SuccessModalRootProps) => {
  const [, setArgs] = useArgs();

  const handleOpenChange: SuccessModalRootProps['onOpenChange'] = (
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

      <SuccessModal.Root {...props} onOpenChange={handleOpenChange} />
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
  component: SuccessModal.Root,
  argTypes: {
    isOpen: { control: 'boolean' },
    children: { table: { disable: true } },
  },
  args: {
    isOpen: false,
    onOpenChange: action('onOpenChange'),
    children: DIALOG,
  },
  render: renderSuccessModal,
} satisfies Meta<typeof SuccessModal.Root>;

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
        void showSuccessModal({
          title: i18n.t('Successfully submitted'),
          description: i18n.t('Successfully submitted text'),
          closeLabel: i18n.t('Close'),
        });
      }}
    >
      showSuccessModal
    </Button>
  ),
};
