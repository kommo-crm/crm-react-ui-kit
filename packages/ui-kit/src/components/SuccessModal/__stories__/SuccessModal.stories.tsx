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
  SuccessModalTheme,
  type SuccessModalRootProps,
  showSuccessModal,
} from '..';

const themeMap = {
  SuccessModalTheme,
};

const USAGE = `
import { useState } from 'react';
import {
  Button,
  ButtonNeutralTheme,
  ButtonPrimaryTheme,
} from '@kommo-crm/crm-react-ui-kit/Button';
import { SuccessModal, SuccessModalTheme } from '@kommo-crm/crm-react-ui-kit/SuccessModal';

function App() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button theme={ButtonPrimaryTheme} onClick={() => setIsOpen(true)}>
        ${i18n.t('Open window')}
      </Button>

      <SuccessModal.Root
        theme={SuccessModalTheme}
        isOpen={isOpen}
        onOpenChange={setIsOpen}
      >
        <SuccessModal.Dialog>
          <SuccessModal.Header>
            <SuccessModal.CloseCrossButton aria-label="${i18n.t('Close')}" />
          </SuccessModal.Header>

          <SuccessModal.Content>
            <SuccessModal.HeaderTitle>
              ${i18n.t('Successfully submitted')}
            </SuccessModal.HeaderTitle>
            <SuccessModal.Description>
              ${i18n.t('Successfully submitted text')}
            </SuccessModal.Description>
          </SuccessModal.Content>

          <SuccessModal.Footer>
            <SuccessModal.FooterActions>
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
      ${i18n.t('Open window')}
    </Button>
  );
}
`;

const DIALOG = (
  <SuccessModal.Dialog>
    <SuccessModal.Header>
      <SuccessModal.CloseCrossButton aria-label={i18n.t('Close')} />
    </SuccessModal.Header>

    <SuccessModal.Content>
      <SuccessModal.HeaderTitle>
        {i18n.t('Successfully submitted')}
      </SuccessModal.HeaderTitle>
      <SuccessModal.Description>
        {i18n.t('Successfully submitted text')}
      </SuccessModal.Description>
    </SuccessModal.Content>

    <SuccessModal.Footer>
      <SuccessModal.FooterActions>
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
  title: 'Components/SuccessModal',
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
    theme: {
      control: 'select',
      options: Object.keys(themeMap),
      mapping: themeMap,
    },
  },
  args: {
    theme: SuccessModalTheme,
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
      {i18n.t('Open window')}
    </Button>
  ),
};

export const SuccessModalThemed: Story = {
  tags: ['!dev'],
  args: { theme: SuccessModalTheme },
};
