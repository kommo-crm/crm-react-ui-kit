import React, { type ReactNode } from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';
import '@ui-kit/tests/unit/resizeObserver';

import {
  ErrorModal,
  ErrorModalCrossCloseButtonTheme,
  ErrorModalDescriptionTheme,
  ErrorModalDialogTheme,
  ErrorModalFooterActionsTheme,
  ErrorModalFooterTheme,
  ErrorModalHeaderTheme,
  ErrorModalTitleTheme,
} from '..';
import { type ErrorModalWindowProps } from '../ErrorModal.props';

const RootWrapper = ({ children }: { children: ReactNode }) => (
  <ErrorModal.Root isOpen onOpenChange={() => undefined}>
    {children}
  </ErrorModal.Root>
);

const DialogWrapper = ({ children }: { children: ReactNode }) => (
  <RootWrapper>
    <ErrorModal.Dialog theme={ErrorModalDialogTheme}>
      {children}
    </ErrorModal.Dialog>
  </RootWrapper>
);

describe('ErrorModal', () => {
  itFollowsComponentContract({
    component: ErrorModal.Dialog,
    displayName: 'ErrorModal.Dialog',
    props: { theme: ErrorModalDialogTheme },
    wrapper: RootWrapper,
  });

  itFollowsComponentContract({
    component: ErrorModal.Header,
    displayName: 'ErrorModal.Header',
    props: { theme: ErrorModalHeaderTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: ErrorModal.Title,
    displayName: 'ErrorModal.Title',
    props: { theme: ErrorModalTitleTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: ErrorModal.CrossCloseButton,
    displayName: 'ErrorModal.CrossCloseButton',
    props: { 'theme': ErrorModalCrossCloseButtonTheme, 'aria-label': 'Close' },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: ErrorModal.Footer,
    displayName: 'ErrorModal.Footer',
    props: { theme: ErrorModalFooterTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: ErrorModal.FooterActions,
    displayName: 'ErrorModal.FooterActions',
    props: { theme: ErrorModalFooterActionsTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: ErrorModal.Close,
    displayName: 'ErrorModal.Close',
    props: { asChild: true, children: <button className="button" /> },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: ErrorModal.Description,
    displayName: 'ErrorModal.Description',
    props: { theme: ErrorModalDescriptionTheme },
    wrapper: DialogWrapper,
  });

  it('should be an alertdialog', () => {
    render(
      <DialogWrapper>
        <ErrorModal.Title theme={ErrorModalTitleTheme}>Title</ErrorModal.Title>
      </DialogWrapper>
    );

    const dialog = screen.getByRole('alertdialog', { name: 'Title' });

    expect(dialog).toBeInTheDocument();
  });

  it('should let the consumer change the role', () => {
    render(
      <RootWrapper>
        <ErrorModal.Dialog theme={ErrorModalDialogTheme} role="dialog" />
      </RootWrapper>
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('should close itself with isDefaultOpen', async () => {
    render(
      <ErrorModal.Root isDefaultOpen>
        <ErrorModal.Dialog theme={ErrorModalDialogTheme} aria-label="Window" />
      </ErrorModal.Root>
    );

    const dialog = screen.getByLabelText('Window');

    await userEvent.keyboard('{Escape}');

    expect(dialog).not.toBeInTheDocument();
  });

  describe('ready window', () => {
    const renderModal = (props: Partial<ErrorModalWindowProps> = {}) => {
      const onOpenChange = jest.fn();

      render(
        <ErrorModal
          isOpen
          onOpenChange={onOpenChange}
          title="Title"
          description="Text"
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

    it('should close by the button and then call onAction', async () => {
      const onAction = jest.fn();
      const { onOpenChange, user } = renderModal({
        actionText: 'Go',
        onAction,
      });

      await user.click(getButton('Go'));

      expect(onOpenChange.mock.calls).toEqual([[false, { reason: 'accept' }]]);
      expect(onAction).toHaveBeenCalledTimes(1);
      expect(onAction.mock.invocationCallOrder[0]).toBeGreaterThan(
        onOpenChange.mock.invocationCallOrder[0]
      );
    });

    it('should not call onAction when closed in another way', async () => {
      const onAction = jest.fn();
      const { onOpenChange, user } = renderModal({
        actionText: 'Go',
        onAction,
      });

      await user.click(getButton('Close'));

      expect(onOpenChange.mock.calls).toEqual([[false, { reason: 'close' }]]);
      expect(onAction).not.toHaveBeenCalled();

      await user.click(getButton('Go'));

      expect(onAction).toHaveBeenCalledTimes(1);
    });

    it('should press the button by Enter', async () => {
      const onAction = jest.fn();
      const { user } = renderModal({ actionText: 'Go', onAction });

      await user.keyboard('{Enter}');

      expect(onAction).toHaveBeenCalledTimes(1);
    });

    it('should have neither the button nor Enter without its text', async () => {
      const { onOpenChange, user } = renderModal();

      expect(screen.getAllByRole('button')).toHaveLength(1);

      await user.keyboard('{Enter}');

      expect(onOpenChange).not.toHaveBeenCalled();

      cleanup();

      const modal = renderModal({ actionText: 'Go' });

      await modal.user.keyboard('{Enter}');

      expect(modal.onOpenChange).toHaveBeenCalledTimes(1);
    });

    it('should put its own theme on the dialog', () => {
      renderModal({
        dialogTheme: {
          ...ErrorModalDialogTheme,
          '--crm-ui-kit-base-modal-dialog-width': '777px',
        },
      });

      expect(getModal().closest('[data-crm-ui-kit-modal-overlay]')).toHaveStyle(
        { '--crm-ui-kit-base-modal-dialog-width': '777px' }
      );
    });

    it('should close itself with isDefaultOpen', async () => {
      render(
        <ErrorModal
          isDefaultOpen
          title="Title"
          description="Text"
          closeLabel="Close"
        />
      );

      await userEvent.keyboard('{Escape}');

      expect(screen.queryByText('Title')).not.toBeInTheDocument();
    });
  });
});
