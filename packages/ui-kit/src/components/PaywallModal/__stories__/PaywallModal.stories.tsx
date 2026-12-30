import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { action } from '@storybook/addon-actions';
import { useArgs } from '@storybook/preview-api';

import { CanvasCentered } from '@storybook-utils/constants';

import { i18n } from '@i18n';

import { showModal } from '@ui-kit/components/BaseModal';
import {
  Button,
  ButtonPrimaryTheme,
  ButtonSecondaryTheme,
} from '@ui-kit/components/Button';

import {
  PaywallModal,
  PaywallModalImageTheme,
  PaywallModalDescriptionTheme,
  PaywallModalDialogLargeTheme,
  PaywallModalDialogSmallTheme,
  PaywallModalFooterActionsTheme,
  PaywallModalFooterTheme,
  PaywallModalHeaderTheme,
  PaywallModalTitleTheme,
  PaywallModalRibbonTheme,
  type PaywallModalProps,
  type PaywallModalRootProps,
} from '..';

const themeMap = {
  PaywallModalDialogSmallTheme,
  PaywallModalDialogLargeTheme,
};

const USAGE = `
import { useState } from 'react';
import { Button, ButtonPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/Button';
import { PaywallModal } from '@kommo-crm/crm-react-ui-kit/PaywallModal';

function App() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button theme={ButtonPrimaryTheme} onClick={() => setIsOpen(true)}>
        ${i18n.t('Open window')}
      </Button>

      <PaywallModal
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        ribbonText="${i18n.t('Pro plan')}"
        title="${i18n.t('Limit reached')}"
        description="${i18n.t('You are using 2 of 2 available connections.')}"
        acceptText="${i18n.t('Go to billing')}"
        cancelText="${i18n.t('Close')}"
      />
    </>
  );
}
`;

const PARTS_USAGE = `
import { useState } from 'react';
import {
  Button,
  ButtonPrimaryTheme,
  ButtonSecondaryTheme,
} from '@kommo-crm/crm-react-ui-kit/Button';
import {
  PaywallModal,
  PaywallModalDescriptionTheme,
  PaywallModalDialogSmallTheme,
  PaywallModalFooterActionsTheme,
  PaywallModalFooterTheme,
  PaywallModalHeaderTheme,
  PaywallModalTitleTheme,
  PaywallModalRibbonTheme,
} from '@kommo-crm/crm-react-ui-kit/PaywallModal';

function App() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button theme={ButtonPrimaryTheme} onClick={() => setIsOpen(true)}>
        ${i18n.t('Open window')}
      </Button>

      <PaywallModal.Root isOpen={isOpen} onOpenChange={setIsOpen}>
        <PaywallModal.Dialog theme={PaywallModalDialogSmallTheme}>
          <PaywallModal.Ribbon theme={PaywallModalRibbonTheme}>
            ${i18n.t('Pro plan')}
          </PaywallModal.Ribbon>

          <PaywallModal.Header theme={PaywallModalHeaderTheme}>
            <PaywallModal.Title theme={PaywallModalTitleTheme}>
              ${i18n.t('Limit reached')}
            </PaywallModal.Title>
          </PaywallModal.Header>

          <PaywallModal.Description theme={PaywallModalDescriptionTheme}>
            ${i18n.t('You are using 2 of 2 available connections.')}
          </PaywallModal.Description>

          <PaywallModal.Footer theme={PaywallModalFooterTheme}>
            <PaywallModal.FooterActions theme={PaywallModalFooterActionsTheme}>
              <Button theme={ButtonPrimaryTheme}>${i18n.t('Go to billing')}</Button>
              <PaywallModal.Close asChild>
                <Button theme={ButtonSecondaryTheme}>${i18n.t('Close')}</Button>
              </PaywallModal.Close>
            </PaywallModal.FooterActions>
          </PaywallModal.Footer>
        </PaywallModal.Dialog>
      </PaywallModal.Root>
    </>
  );
}
`;

const METHOD_USAGE = `
import { showModal } from '@kommo-crm/crm-react-ui-kit/BaseModal';
import { Button, ButtonPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/Button';
import { PaywallModal } from '@kommo-crm/crm-react-ui-kit/PaywallModal';

function App() {
  const handleClick = () => {
    showModal(PaywallModal, {
      ribbonText: '${i18n.t('Pro plan')}',
      title: '${i18n.t('Limit reached')}',
      description: '${i18n.t('You are using 2 of 2 available connections.')}',
      acceptText: '${i18n.t('Go to billing')}',
      cancelText: '${i18n.t('Close')}',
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
  <>
    <PaywallModal.Ribbon theme={PaywallModalRibbonTheme}>
      {i18n.t('Pro plan')}
    </PaywallModal.Ribbon>

    <PaywallModal.Header theme={PaywallModalHeaderTheme}>
      <PaywallModal.Title theme={PaywallModalTitleTheme}>
        {i18n.t('Limit reached')}
      </PaywallModal.Title>
    </PaywallModal.Header>

    <PaywallModal.Description theme={PaywallModalDescriptionTheme}>
      {i18n.t('You are using 2 of 2 available connections.')}
    </PaywallModal.Description>

    <PaywallModal.Footer theme={PaywallModalFooterTheme}>
      <PaywallModal.FooterActions theme={PaywallModalFooterActionsTheme}>
        <Button theme={ButtonPrimaryTheme}>{i18n.t('Go to billing')}</Button>
        <PaywallModal.Close asChild>
          <Button theme={ButtonSecondaryTheme}>{i18n.t('Close')}</Button>
        </PaywallModal.Close>
      </PaywallModal.FooterActions>
    </PaywallModal.Footer>
  </>
);

const renderPaywallModal = (props: PaywallModalProps) => {
  const [, setArgs] = useArgs();

  const handleOpenChange: PaywallModalProps['onOpenChange'] = (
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

      <PaywallModal {...props} onOpenChange={handleOpenChange} />
    </>
  );
};

const meta = {
  title: 'Modals/PaywallModal',
  parameters: {
    ...CanvasCentered,
    docs: {
      source: { code: USAGE, language: 'jsx' },
    },
  },
  component: PaywallModal,
  argTypes: {
    isOpen: { control: 'boolean' },
    title: { control: 'text' },
    description: { control: 'text' },
    dialogTheme: {
      control: 'select',
      options: Object.keys(themeMap),
      mapping: themeMap,
    },
  },
  args: {
    isOpen: false,
    onOpenChange: action('onOpenChange'),
    ribbonText: i18n.t('Pro plan'),
    title: i18n.t('Limit reached'),
    description: i18n.t('You are using 2 of 2 available connections.'),
    acceptText: i18n.t('Go to billing'),
    cancelText: i18n.t('Close'),
    onAccept: action('onAccept'),
    onCancel: action('onCancel'),
    dialogTheme: PaywallModalDialogSmallTheme,
  },
  render: renderPaywallModal,
} satisfies Meta<typeof PaywallModal>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

const WindowOfParts = ({
  children,
}: Pick<PaywallModalRootProps, 'children'>) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleOpenChange = (nextIsOpen: boolean) => setIsOpen(nextIsOpen);

  return (
    <>
      <Button theme={ButtonPrimaryTheme} onClick={() => setIsOpen(true)}>
        {i18n.t('Open window')}
      </Button>

      <PaywallModal.Root isOpen={isOpen} onOpenChange={handleOpenChange}>
        {children}
      </PaywallModal.Root>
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
  render: () => (
    <WindowOfParts>
      <PaywallModal.Dialog theme={PaywallModalDialogSmallTheme}>
        {PARTS}
      </PaywallModal.Dialog>
    </WindowOfParts>
  ),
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
        void showModal(PaywallModal, {
          ribbonText: i18n.t('Pro plan'),
          title: i18n.t('Limit reached'),
          description: i18n.t('You are using 2 of 2 available connections.'),
          acceptText: i18n.t('Go to billing'),
          cancelText: i18n.t('Close'),
        });
      }}
    >
      showModal
    </Button>
  ),
};

const MEDIA_STYLE = {
  height: '100%',
  background: 'var(--crm-ui-kit-palette-background-default)',
};

const PARTS_WITH_MEDIA = (
  <>
    <PaywallModal.Ribbon theme={PaywallModalRibbonTheme}>
      {i18n.t('Pro plan')}
    </PaywallModal.Ribbon>

    <PaywallModal.Header theme={PaywallModalHeaderTheme}>
      <PaywallModal.Title theme={PaywallModalTitleTheme}>
        {i18n.t('Limit reached')}
      </PaywallModal.Title>
    </PaywallModal.Header>

    <PaywallModal.Description theme={PaywallModalDescriptionTheme}>
      {i18n.t('You are using 2 of 2 available connections.')}
    </PaywallModal.Description>

    <PaywallModal.Image theme={PaywallModalImageTheme}>
      <div style={MEDIA_STYLE} />
    </PaywallModal.Image>

    <PaywallModal.Footer theme={PaywallModalFooterTheme}>
      <PaywallModal.FooterActions theme={PaywallModalFooterActionsTheme}>
        <Button theme={ButtonPrimaryTheme}>{i18n.t('Go to billing')}</Button>
        <PaywallModal.Close asChild>
          <Button theme={ButtonSecondaryTheme}>{i18n.t('Close')}</Button>
        </PaywallModal.Close>
      </PaywallModal.FooterActions>
    </PaywallModal.Footer>
  </>
);

export const Image: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <WindowOfParts>
      <PaywallModal.Dialog theme={PaywallModalDialogLargeTheme}>
        {PARTS_WITH_MEDIA}
      </PaywallModal.Dialog>
    </WindowOfParts>
  ),
};

export const PaywallModalDialogSmall: Story = {
  tags: ['!dev'],
};

export const PaywallModalDialogLarge: Story = {
  ...Image,
  tags: ['!dev'],
};
