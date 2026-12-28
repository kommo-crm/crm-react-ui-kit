import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { action } from '@storybook/addon-actions';
import { useArgs } from '@storybook/preview-api';

import { CanvasCentered } from '@storybook-utils/constants';

import { i18n } from '@i18n';

import {
  Button,
  ButtonPrimaryTheme,
  ButtonSecondaryTheme,
} from '@ui-kit/components/Button';

import {
  PaywallModal,
  PaywallModalSmallTheme,
  PaywallModalLargeTheme,
  type PaywallModalRootProps,
  showPaywallModal,
} from '..';

const themeMap = {
  PaywallModalSmallTheme,
  PaywallModalLargeTheme,
};

const USAGE = `
import { useState } from 'react';
import {
  Button,
  ButtonPrimaryTheme,
  ButtonSecondaryTheme,
} from '@kommo-crm/crm-react-ui-kit/Button';
import {
  PaywallModal,
  PaywallModalSmallTheme,
} from '@kommo-crm/crm-react-ui-kit/PaywallModal';

function App() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button theme={ButtonPrimaryTheme} onClick={() => setIsOpen(true)}>
        ${i18n.t('Open window')}
      </Button>

      <PaywallModal.Root
        theme={PaywallModalSmallTheme}
        isOpen={isOpen}
        onOpenChange={setIsOpen}
      >
        <PaywallModal.Dialog>
          <PaywallModal.Ribbon
            label="${i18n.t('Pro plan')}"
          />

          <PaywallModal.Header>
            <PaywallModal.HeaderTitle>${i18n.t('Limit reached')}</PaywallModal.HeaderTitle>
          </PaywallModal.Header>

          <PaywallModal.Description>
            ${i18n.t('Limit reached text')}
          </PaywallModal.Description>

          <PaywallModal.Footer>
            <PaywallModal.FooterActions>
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
import { Button, ButtonPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/Button';
import { showPaywallModal } from '@kommo-crm/crm-react-ui-kit/PaywallModal';

function App() {
  const handleClick = () => {
    showPaywallModal({
      ribbonLabel: '${i18n.t('Pro plan')}',
      title: '${i18n.t('Limit reached')}',
      description: '${i18n.t('Limit reached text')}',
      acceptText: '${i18n.t('Go to billing')}',
      cancelText: '${i18n.t('Close')}',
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
  <PaywallModal.Dialog>
    <PaywallModal.Ribbon label={i18n.t('Pro plan')} />

    <PaywallModal.Header>
      <PaywallModal.HeaderTitle>
        {i18n.t('Limit reached')}
      </PaywallModal.HeaderTitle>
    </PaywallModal.Header>

    <PaywallModal.Description>
      {i18n.t('Limit reached text')}
    </PaywallModal.Description>

    <PaywallModal.Footer>
      <PaywallModal.FooterActions>
        <Button theme={ButtonPrimaryTheme}>{i18n.t('Go to billing')}</Button>
        <PaywallModal.Close asChild>
          <Button theme={ButtonSecondaryTheme}>{i18n.t('Close')}</Button>
        </PaywallModal.Close>
      </PaywallModal.FooterActions>
    </PaywallModal.Footer>
  </PaywallModal.Dialog>
);

const renderPaywallModal = (props: PaywallModalRootProps) => {
  const [, setArgs] = useArgs();

  const handleOpenChange: PaywallModalRootProps['onOpenChange'] = (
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

      <PaywallModal.Root {...props} onOpenChange={handleOpenChange} />
    </>
  );
};

const meta = {
  title: 'Components/PaywallModal',
  parameters: {
    ...CanvasCentered,
    docs: {
      source: { code: USAGE, language: 'jsx' },
    },
  },
  component: PaywallModal.Root,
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
    theme: PaywallModalSmallTheme,
    isOpen: false,
    onOpenChange: action('onOpenChange'),
    children: DIALOG,
  },
  render: renderPaywallModal,
} satisfies Meta<typeof PaywallModal.Root>;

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
        void showPaywallModal({
          ribbonLabel: i18n.t('Pro plan'),
          title: i18n.t('Limit reached'),
          description: i18n.t('Limit reached text'),
          acceptText: i18n.t('Go to billing'),
          cancelText: i18n.t('Close'),
        });
      }}
    >
      {i18n.t('Open window')}
    </Button>
  ),
};

const MEDIA_STYLE = {
  height: '100%',
  background: 'var(--crm-ui-kit-palette-background-default)',
};

const DIALOG_WITH_MEDIA = (
  <PaywallModal.Dialog>
    <PaywallModal.Ribbon label={i18n.t('Pro plan')} />

    <PaywallModal.Header>
      <PaywallModal.HeaderTitle>
        {i18n.t('Limit reached')}
      </PaywallModal.HeaderTitle>
    </PaywallModal.Header>

    <PaywallModal.Description>
      {i18n.t('Limit reached text')}
    </PaywallModal.Description>

    <PaywallModal.AsideContent>
      <div style={MEDIA_STYLE} />
    </PaywallModal.AsideContent>

    <PaywallModal.Footer>
      <PaywallModal.FooterActions>
        <Button theme={ButtonPrimaryTheme}>{i18n.t('Go to billing')}</Button>
        <PaywallModal.Close asChild>
          <Button theme={ButtonSecondaryTheme}>{i18n.t('Close')}</Button>
        </PaywallModal.Close>
      </PaywallModal.FooterActions>
    </PaywallModal.Footer>
  </PaywallModal.Dialog>
);

export const AsideContent: Story = {
  args: { theme: PaywallModalLargeTheme, children: DIALOG_WITH_MEDIA },
};

export const PaywallModalSmall: Story = {
  tags: ['!dev'],
  args: { theme: PaywallModalSmallTheme },
};

export const PaywallModalLarge: Story = {
  tags: ['!dev'],
  args: { theme: PaywallModalLargeTheme, children: DIALOG_WITH_MEDIA },
};
