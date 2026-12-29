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
  PaywallModalAsideContentTheme,
  PaywallModalDescriptionTheme,
  PaywallModalDialogLargeTheme,
  PaywallModalDialogSmallTheme,
  PaywallModalFooterActionsTheme,
  PaywallModalFooterTheme,
  PaywallModalHeaderTheme,
  PaywallModalHeaderTitleTheme,
  PaywallModalRibbonTheme,
  type PaywallModalDialogThemeType,
  type PaywallModalRootProps,
  showPaywallModal,
} from '..';

const themeMap = {
  PaywallModalDialogSmallTheme,
  PaywallModalDialogLargeTheme,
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
  PaywallModalDescriptionTheme,
  PaywallModalDialogSmallTheme,
  PaywallModalFooterActionsTheme,
  PaywallModalFooterTheme,
  PaywallModalHeaderTheme,
  PaywallModalHeaderTitleTheme,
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
          <PaywallModal.Ribbon
            theme={PaywallModalRibbonTheme}
            label="${i18n.t('Pro plan')}"
          />

          <PaywallModal.Header theme={PaywallModalHeaderTheme}>
            <PaywallModal.HeaderTitle theme={PaywallModalHeaderTitleTheme}>
              ${i18n.t('Limit reached')}
            </PaywallModal.HeaderTitle>
          </PaywallModal.Header>

          <PaywallModal.Description theme={PaywallModalDescriptionTheme}>
            ${i18n.t('Limit reached text')}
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
      showPaywallModal
    </Button>
  );
}
`;

const CONTENT = (
  <>
    <PaywallModal.Ribbon
      theme={PaywallModalRibbonTheme}
      label={i18n.t('Pro plan')}
    />

    <PaywallModal.Header theme={PaywallModalHeaderTheme}>
      <PaywallModal.HeaderTitle theme={PaywallModalHeaderTitleTheme}>
        {i18n.t('Limit reached')}
      </PaywallModal.HeaderTitle>
    </PaywallModal.Header>

    <PaywallModal.Description theme={PaywallModalDescriptionTheme}>
      {i18n.t('Limit reached text')}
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

type PaywallModalStoryProps = PaywallModalRootProps & {
  /**
   * Theme of `PaywallModal.Dialog`: the size of the window.
   */
  theme: PaywallModalDialogThemeType;
};

const renderPaywallModal = (props: PaywallModalStoryProps) => {
  const { theme, children, ...rest } = props;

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

      <PaywallModal.Root {...rest} onOpenChange={handleOpenChange}>
        <PaywallModal.Dialog theme={theme}>{children}</PaywallModal.Dialog>
      </PaywallModal.Root>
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
  component: PaywallModal.Root,
  argTypes: {
    isOpen: { control: 'boolean' },
    children: { table: { disable: true } },
    theme: {
      description: i18n.t('modal-dialog-theme'),
      control: 'select',
      options: Object.keys(themeMap),
      mapping: themeMap,
      table: {
        category: 'PaywallModal.Dialog',
        type: { summary: 'PaywallModalDialogThemeType' },
      },
    },
  },
  args: {
    theme: PaywallModalDialogSmallTheme,
    isOpen: false,
    onOpenChange: action('onOpenChange'),
    children: CONTENT,
  },
  render: renderPaywallModal,
} satisfies Meta<PaywallModalStoryProps>;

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
      showPaywallModal
    </Button>
  ),
};

const MEDIA_STYLE = {
  height: '100%',
  background: 'var(--crm-ui-kit-palette-background-default)',
};

const CONTENT_WITH_MEDIA = (
  <>
    <PaywallModal.Ribbon
      theme={PaywallModalRibbonTheme}
      label={i18n.t('Pro plan')}
    />

    <PaywallModal.Header theme={PaywallModalHeaderTheme}>
      <PaywallModal.HeaderTitle theme={PaywallModalHeaderTitleTheme}>
        {i18n.t('Limit reached')}
      </PaywallModal.HeaderTitle>
    </PaywallModal.Header>

    <PaywallModal.Description theme={PaywallModalDescriptionTheme}>
      {i18n.t('Limit reached text')}
    </PaywallModal.Description>

    <PaywallModal.AsideContent theme={PaywallModalAsideContentTheme}>
      <div style={MEDIA_STYLE} />
    </PaywallModal.AsideContent>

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

export const AsideContent: Story = {
  args: { theme: PaywallModalDialogLargeTheme, children: CONTENT_WITH_MEDIA },
};

export const PaywallModalDialogSmall: Story = {
  tags: ['!dev'],
  args: { theme: PaywallModalDialogSmallTheme },
};

export const PaywallModalDialogLarge: Story = {
  ...AsideContent,
  tags: ['!dev'],
};
