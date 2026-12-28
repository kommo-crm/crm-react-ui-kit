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
import { Input, InputLightTheme } from '@ui-kit/components/Input';

import {
  Modal,
  ModalSmallTheme,
  ModalMediumTheme,
  ModalLargeTheme,
  type ModalRootProps,
} from '..';

const themeMap = {
  ModalSmallTheme,
  ModalMediumTheme,
  ModalLargeTheme,
};

const USAGE = `
import { useState } from 'react';
import {
  Button,
  ButtonPrimaryTheme,
  ButtonSecondaryTheme,
} from '@kommo-crm/crm-react-ui-kit/Button';
import { Input, InputLightTheme } from '@kommo-crm/crm-react-ui-kit/Input';
import {
  Modal,
  ModalSmallTheme,
} from '@kommo-crm/crm-react-ui-kit/Modal';

function App() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button theme={ButtonPrimaryTheme} onClick={() => setIsOpen(true)}>
        ${i18n.t('Open window')}
      </Button>

      <Modal.Root
        theme={ModalSmallTheme}
        isOpen={isOpen}
        onOpenChange={setIsOpen}
      >
        <Modal.Dialog>
          <Modal.Header>
            <Modal.HeaderTitle>${i18n.t('New task')}</Modal.HeaderTitle>
            <Modal.CloseCrossButton aria-label="${i18n.t('Close')}" />
          </Modal.Header>

          <Modal.Subheading>${i18n.t('Modal subheading')}</Modal.Subheading>

          <Modal.Description>
            ${i18n.t('Modal description')}
          </Modal.Description>

          <Modal.Content>
            <Input theme={InputLightTheme} placeholder="${i18n.t('Task text')}" />
          </Modal.Content>

          <Modal.Footer>
            <Modal.FooterActions>
              <Button theme={ButtonPrimaryTheme}>${i18n.t('Save')}</Button>
              <Modal.Close asChild>
                <Button theme={ButtonSecondaryTheme}>${i18n.t('Cancel')}</Button>
              </Modal.Close>
            </Modal.FooterActions>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Root>
    </>
  );
}
`;

const DIALOG = (
  <Modal.Dialog>
    <Modal.Header>
      <Modal.HeaderTitle>{i18n.t('New task')}</Modal.HeaderTitle>
      <Modal.CloseCrossButton aria-label={i18n.t('Close')} />
    </Modal.Header>

    <Modal.Subheading>{i18n.t('Modal subheading')}</Modal.Subheading>

    <Modal.Description>{i18n.t('Modal description')}</Modal.Description>

    <Modal.Content>
      <Input theme={InputLightTheme} placeholder={i18n.t('Task text')} />
    </Modal.Content>

    <Modal.Footer>
      <Modal.FooterActions>
        <Button theme={ButtonPrimaryTheme}>{i18n.t('Save')}</Button>
        <Modal.Close asChild>
          <Button theme={ButtonSecondaryTheme}>{i18n.t('Cancel')}</Button>
        </Modal.Close>
      </Modal.FooterActions>
    </Modal.Footer>
  </Modal.Dialog>
);

const renderModal = (props: ModalRootProps) => {
  const [, setArgs] = useArgs();

  const handleOpenChange: ModalRootProps['onOpenChange'] = (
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

      <Modal.Root {...props} onOpenChange={handleOpenChange} />
    </>
  );
};

const meta = {
  title: 'Components/Modal',
  parameters: {
    ...CanvasCentered,
    docs: {
      source: { code: USAGE, language: 'jsx' },
    },
  },
  component: Modal.Root,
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
    theme: ModalSmallTheme,
    isOpen: false,
    onOpenChange: action('onOpenChange'),
    children: DIALOG,
  },
  render: renderModal,
} satisfies Meta<typeof Modal.Root>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const HeaderActions: Story = {
  args: {
    children: (
      <Modal.Dialog>
        <Modal.Header>
          <Modal.HeaderTitle>{i18n.t('New task')}</Modal.HeaderTitle>
          <Modal.HeaderActions>
            <Button theme={ButtonPrimaryTheme}>{i18n.t('Save')}</Button>
            <Modal.Close asChild>
              <Button theme={ButtonSecondaryTheme}>{i18n.t('Cancel')}</Button>
            </Modal.Close>
          </Modal.HeaderActions>
        </Modal.Header>

        <Modal.Description>{i18n.t('Modal description')}</Modal.Description>
      </Modal.Dialog>
    ),
  },
};

const MEDIA_STYLE = {
  height: '100%',
  minHeight: 160,
  background: 'var(--crm-ui-kit-palette-background-default)',
};

export const AsideContent: Story = {
  args: {
    theme: ModalLargeTheme,
    children: (
      <Modal.Dialog>
        <Modal.Header>
          <Modal.HeaderTitle>{i18n.t('New task')}</Modal.HeaderTitle>
          <Modal.CloseCrossButton aria-label={i18n.t('Close')} />
        </Modal.Header>

        <Modal.Description>{i18n.t('Modal description')}</Modal.Description>

        <Modal.AsideContent>
          <div style={MEDIA_STYLE} />
        </Modal.AsideContent>
      </Modal.Dialog>
    ),
  },
};

export const ModalSmall: Story = {
  tags: ['!dev'],
  args: { theme: ModalSmallTheme },
};

export const ModalMedium: Story = {
  tags: ['!dev'],
  args: { theme: ModalMediumTheme },
};

export const ModalLarge: Story = {
  tags: ['!dev'],
  args: { theme: ModalLargeTheme },
};
