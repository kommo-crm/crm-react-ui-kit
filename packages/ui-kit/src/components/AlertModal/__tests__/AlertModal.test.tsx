import React, { type ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';
import '@ui-kit/tests/unit/resizeObserver';

import {
  AlertModal,
  AlertModalCrossCloseButtonTheme,
  AlertModalDescriptionTheme,
  AlertModalDialogTheme,
  AlertModalFooterActionsTheme,
  AlertModalFooterTheme,
  AlertModalHeaderTheme,
  AlertModalTitleTheme,
} from '..';
import { type AlertModalWindowProps } from '../AlertModal.props';

const RootWrapper = ({ children }: { children: ReactNode }) => (
  <AlertModal.Root isOpen onOpenChange={() => undefined}>
    {children}
  </AlertModal.Root>
);

const DialogWrapper = ({ children }: { children: ReactNode }) => (
  <RootWrapper>
    <AlertModal.Dialog theme={AlertModalDialogTheme}>
      {children}
    </AlertModal.Dialog>
  </RootWrapper>
);

describe('AlertModal', () => {
  itFollowsComponentContract({
    component: AlertModal.Dialog,
    displayName: 'AlertModal.Dialog',
    props: { theme: AlertModalDialogTheme },
    wrapper: RootWrapper,
  });

  itFollowsComponentContract({
    component: AlertModal.Header,
    displayName: 'AlertModal.Header',
    props: { theme: AlertModalHeaderTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: AlertModal.Title,
    displayName: 'AlertModal.Title',
    props: { theme: AlertModalTitleTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: AlertModal.CrossCloseButton,
    displayName: 'AlertModal.CrossCloseButton',
    props: { 'theme': AlertModalCrossCloseButtonTheme, 'aria-label': 'Close' },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: AlertModal.Description,
    displayName: 'AlertModal.Description',
    props: { theme: AlertModalDescriptionTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: AlertModal.Footer,
    displayName: 'AlertModal.Footer',
    props: { theme: AlertModalFooterTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: AlertModal.FooterActions,
    displayName: 'AlertModal.FooterActions',
    props: { theme: AlertModalFooterActionsTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: AlertModal.Close,
    displayName: 'AlertModal.Close',
    props: { asChild: true, children: <button className="button" /> },
    wrapper: DialogWrapper,
  });

  it('should be an alertdialog with a description', () => {
    render(
      <DialogWrapper>
        <AlertModal.Title theme={AlertModalTitleTheme}>Title</AlertModal.Title>
        <AlertModal.Description theme={AlertModalDescriptionTheme}>
          Description
        </AlertModal.Description>
      </DialogWrapper>
    );

    const dialog = screen.getByRole('alertdialog', { name: 'Title' });

    expect(dialog).toHaveAccessibleDescription('Description');
  });

  it('should let the consumer change the role', () => {
    render(
      <RootWrapper>
        <AlertModal.Dialog theme={AlertModalDialogTheme} role="dialog" />
      </RootWrapper>
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('should close itself with isDefaultOpen', async () => {
    render(
      <AlertModal.Root isDefaultOpen>
        <AlertModal.Dialog theme={AlertModalDialogTheme} aria-label="Window" />
      </AlertModal.Root>
    );

    const dialog = screen.getByLabelText('Window');

    await userEvent.keyboard('{Escape}');

    expect(dialog).not.toBeInTheDocument();
  });

  describe('ready window', () => {
    const renderModal = (props: Partial<AlertModalWindowProps> = {}) => {
      const onOpenChange = jest.fn();

      render(
        <AlertModal
          isOpen
          onOpenChange={onOpenChange}
          title="Title"
          description="Text"
          acceptText="Got it"
          closeLabel="Close"
          {...props}
        />
      );

      return { onOpenChange, user: userEvent.setup() };
    };

    const getModal = () => screen.getByRole('alertdialog', { name: 'Title' });
    const getButton = (name: string) => screen.getByRole('button', { name });

    it('should render the description only with its text', () => {
      renderModal({ description: undefined });

      expect(getModal()).not.toHaveAttribute('aria-describedby');
    });

    it('should show a description of zero', () => {
      renderModal({ description: 0 });

      expect(getModal()).toHaveAccessibleDescription('0');
    });

    it.each([
      ['the button', 'accept', () => userEvent.click(getButton('Got it'))],
      ['Enter', 'accept', () => userEvent.keyboard('{Enter}')],
      ['the cross', 'close', () => userEvent.click(getButton('Close'))],
    ])('should ask to close it by %s', async (_, reason, close) => {
      const { onOpenChange } = renderModal();

      await close();

      expect(onOpenChange.mock.calls).toEqual([[false, { reason }]]);
    });

    it('should put its own theme on the dialog', () => {
      renderModal({
        dialogTheme: {
          ...AlertModalDialogTheme,
          '--crm-ui-kit-base-modal-dialog-width': '777px',
        },
      });

      expect(getModal().closest('[data-crm-ui-kit-modal-overlay]')).toHaveStyle(
        { '--crm-ui-kit-base-modal-dialog-width': '777px' }
      );
    });

    it('should close itself with isDefaultOpen', async () => {
      render(
        <AlertModal
          isDefaultOpen
          title="Title"
          description="Text"
          acceptText="Got it"
          closeLabel="Close"
        />
      );

      await userEvent.keyboard('{Escape}');

      expect(screen.queryByText('Title')).not.toBeInTheDocument();
    });
  });
});
