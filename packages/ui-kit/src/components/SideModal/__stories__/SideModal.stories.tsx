import React, { useState } from 'react';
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
  Modal,
  ModalCrossCloseButtonTheme,
  ModalDescriptionTheme,
  ModalDialogSmallTheme,
  ModalHeaderTheme,
  ModalTitleTheme,
} from '@ui-kit/components/Modal';
import { Text, TextPrimaryTheme } from '@ui-kit/components/Text';

import {
  SideModal,
  SideModalCrossCloseButtonTheme,
  SideModalContentTheme,
  SideModalDialogTheme,
  SideModalFooterActionsTheme,
  SideModalFooterTheme,
  SideModalHeaderTheme,
  SideModalTitleTheme,
  type SideModalRootProps,
} from '..';

const USAGE = `
import { useState } from 'react';
import {
  Button,
  ButtonPrimaryTheme,
  ButtonSecondaryTheme,
} from '@kommo-crm/crm-react-ui-kit/Button';
import { Text, TextPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/Text';
import {
  SideModal,
  SideModalCrossCloseButtonTheme,
  SideModalContentTheme,
  SideModalDialogTheme,
  SideModalFooterActionsTheme,
  SideModalFooterTheme,
  SideModalHeaderTheme,
  SideModalTitleTheme,
} from '@kommo-crm/crm-react-ui-kit/SideModal';

function App() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button theme={ButtonPrimaryTheme} onClick={() => setIsOpen(true)}>
        ${i18n.t('Open window')}
      </Button>

      <SideModal.Root isOpen={isOpen} onOpenChange={setIsOpen}>
        <SideModal.Dialog theme={SideModalDialogTheme}>
          <SideModal.CrossCloseButton
            theme={SideModalCrossCloseButtonTheme}
            aria-label="${i18n.t('Close')}"
          />

          <SideModal.Header theme={SideModalHeaderTheme}>
            <SideModal.Title theme={SideModalTitleTheme}>
              ${i18n.t('Scheduling')}
            </SideModal.Title>
          </SideModal.Header>

          <SideModal.Content theme={SideModalContentTheme}>
            <Text theme={TextPrimaryTheme} size="l">
              ${i18n.t('Clients choose a free time on the booking page, and the meeting appears in the calendar.')}
            </Text>
          </SideModal.Content>

          <SideModal.Footer theme={SideModalFooterTheme}>
            <SideModal.FooterActions theme={SideModalFooterActionsTheme}>
              <Button theme={ButtonPrimaryTheme}>${i18n.t('Save')}</Button>
              <SideModal.Close asChild>
                <Button theme={ButtonSecondaryTheme}>${i18n.t('Cancel')}</Button>
              </SideModal.Close>
            </SideModal.FooterActions>
          </SideModal.Footer>
        </SideModal.Dialog>
      </SideModal.Root>
    </>
  );
}
`;

const DIALOG = (
  <SideModal.Dialog theme={SideModalDialogTheme}>
    <SideModal.CrossCloseButton
      theme={SideModalCrossCloseButtonTheme}
      aria-label={i18n.t('Close')}
    />

    <SideModal.Header theme={SideModalHeaderTheme}>
      <SideModal.Title theme={SideModalTitleTheme}>
        {i18n.t('Scheduling')}
      </SideModal.Title>
    </SideModal.Header>

    <SideModal.Content theme={SideModalContentTheme}>
      <Text theme={TextPrimaryTheme} size="l">
        {i18n.t(
          'Clients choose a free time on the booking page, and the meeting appears in the calendar.'
        )}
      </Text>
    </SideModal.Content>

    <SideModal.Footer theme={SideModalFooterTheme}>
      <SideModal.FooterActions theme={SideModalFooterActionsTheme}>
        <Button theme={ButtonPrimaryTheme}>{i18n.t('Save')}</Button>
        <SideModal.Close asChild>
          <Button theme={ButtonSecondaryTheme}>{i18n.t('Cancel')}</Button>
        </SideModal.Close>
      </SideModal.FooterActions>
    </SideModal.Footer>
  </SideModal.Dialog>
);

const renderSideModal = (props: SideModalRootProps) => {
  const [, setArgs] = useArgs();

  const handleOpenChange: SideModalRootProps['onOpenChange'] = (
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

      <SideModal.Root {...props} onOpenChange={handleOpenChange} />
    </>
  );
};

const meta = {
  title: 'Modals/SideModal',
  parameters: {
    ...CanvasCentered,
    docs: {
      source: { code: USAGE, language: 'jsx' },
    },
  },
  component: SideModal.Root,
  argTypes: {
    isOpen: { control: 'boolean' },
    children: { table: { disable: true } },
  },
  args: {
    isOpen: false,
    onOpenChange: action('onOpenChange'),
    children: DIALOG,
  },
  render: renderSideModal,
} satisfies Meta<typeof SideModal.Root>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

const LINES_COUNT = 60;

export const LongContent: Story = {
  args: {
    children: (
      <SideModal.Dialog
        theme={SideModalDialogTheme}
        aria-label={i18n.t('Long text')}
      >
        <SideModal.CrossCloseButton
          theme={SideModalCrossCloseButtonTheme}
          aria-label={i18n.t('Close')}
        />

        <SideModal.Content theme={SideModalContentTheme}>
          {Array.from({ length: LINES_COUNT }, (_, index) => (
            <Text
              key={index}
              theme={TextPrimaryTheme}
              size="l"
              style={{ display: 'block' }}
            >
              {i18n.t(
                'Clients choose a free time on the booking page, and the meeting appears in the calendar.'
              )}
            </Text>
          ))}
        </SideModal.Content>
      </SideModal.Dialog>
    ),
  },
};

export const Loading: Story = {
  args: {
    children: (
      <SideModal.Dialog
        theme={SideModalDialogTheme}
        aria-label={i18n.t('Scheduling')}
        isLoading
      />
    ),
  },
};

const NestedWindow = () => {
  const [isOpen, setIsOpen] = useState(false);

  const handleOpenChange = (nextIsOpen: boolean) => setIsOpen(nextIsOpen);

  return (
    <>
      <Button theme={ButtonPrimaryTheme} onClick={() => setIsOpen(true)}>
        {i18n.t('Open window')}
      </Button>

      <Modal.Root isOpen={isOpen} onOpenChange={handleOpenChange}>
        <Modal.Dialog theme={ModalDialogSmallTheme}>
          <Modal.Header theme={ModalHeaderTheme}>
            <Modal.Title theme={ModalTitleTheme}>
              {i18n.t('New task')}
            </Modal.Title>
            <Modal.CrossCloseButton
              theme={ModalCrossCloseButtonTheme}
              aria-label={i18n.t('Close')}
            />
          </Modal.Header>

          <Modal.Description theme={ModalDescriptionTheme}>
            {i18n.t('The assignee will get a notification.')}
          </Modal.Description>
        </Modal.Dialog>
      </Modal.Root>
    </>
  );
};

export const NestedModal: Story = {
  args: {
    children: (
      <SideModal.Dialog
        theme={SideModalDialogTheme}
        aria-label={i18n.t('Scheduling')}
      >
        <SideModal.CrossCloseButton
          theme={SideModalCrossCloseButtonTheme}
          aria-label={i18n.t('Close')}
        />

        <SideModal.Content theme={SideModalContentTheme}>
          <NestedWindow />
        </SideModal.Content>
      </SideModal.Dialog>
    ),
  },
};
