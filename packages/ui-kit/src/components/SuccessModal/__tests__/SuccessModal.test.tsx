import React, { type ReactNode } from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';
import '@ui-kit/tests/unit/resizeObserver';

import {
  SuccessModal,
  SuccessModalCrossCloseButtonTheme,
  SuccessModalContentTheme,
  SuccessModalDescriptionTheme,
  SuccessModalDialogTheme,
  SuccessModalFooterActionsTheme,
  SuccessModalFooterTheme,
  SuccessModalHeaderTheme,
  SuccessModalTitleTheme,
} from '..';
import { type SuccessModalWindowProps } from '../SuccessModal.props';

const RootWrapper = ({ children }: { children: ReactNode }) => (
  <SuccessModal.Root isOpen onOpenChange={() => undefined}>
    {children}
  </SuccessModal.Root>
);

const DialogWrapper = ({ children }: { children: ReactNode }) => (
  <RootWrapper>
    <SuccessModal.Dialog theme={SuccessModalDialogTheme}>
      {children}
    </SuccessModal.Dialog>
  </RootWrapper>
);

describe('SuccessModal', () => {
  itFollowsComponentContract({
    component: SuccessModal.Dialog,
    displayName: 'SuccessModal.Dialog',
    props: { theme: SuccessModalDialogTheme },
    wrapper: RootWrapper,
  });

  itFollowsComponentContract({
    component: SuccessModal.Header,
    displayName: 'SuccessModal.Header',
    props: { theme: SuccessModalHeaderTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: SuccessModal.Title,
    displayName: 'SuccessModal.Title',
    props: { theme: SuccessModalTitleTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: SuccessModal.CrossCloseButton,
    displayName: 'SuccessModal.CrossCloseButton',
    props: {
      'theme': SuccessModalCrossCloseButtonTheme,
      'aria-label': 'Close',
    },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: SuccessModal.Description,
    displayName: 'SuccessModal.Description',
    props: { theme: SuccessModalDescriptionTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: SuccessModal.Content,
    displayName: 'SuccessModal.Content',
    props: { theme: SuccessModalContentTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: SuccessModal.Footer,
    displayName: 'SuccessModal.Footer',
    props: { theme: SuccessModalFooterTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: SuccessModal.FooterActions,
    displayName: 'SuccessModal.FooterActions',
    props: { theme: SuccessModalFooterActionsTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: SuccessModal.Close,
    displayName: 'SuccessModal.Close',
    props: { asChild: true, children: <button className="button" /> },
    wrapper: DialogWrapper,
  });

  it('should hide the check mark from a screen reader', () => {
    render(
      <DialogWrapper>
        <SuccessModal.Content
          theme={SuccessModalContentTheme}
          data-testid="content"
        >
          <SuccessModal.Title theme={SuccessModalTitleTheme}>
            Title
          </SuccessModal.Title>
        </SuccessModal.Content>
      </DialogWrapper>
    );

    const icon = screen.getByTestId('content').firstElementChild;

    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(icon?.nextElementSibling).toHaveTextContent('Title');
  });

  it('should close itself with isDefaultOpen', async () => {
    render(
      <SuccessModal.Root isDefaultOpen>
        <SuccessModal.Dialog
          theme={SuccessModalDialogTheme}
          aria-label="Window"
        />
      </SuccessModal.Root>
    );

    const dialog = screen.getByLabelText('Window');

    await userEvent.keyboard('{Escape}');

    expect(dialog).not.toBeInTheDocument();
  });

  describe('ready window', () => {
    const renderModal = (props: Partial<SuccessModalWindowProps> = {}) => {
      const onOpenChange = jest.fn();

      render(
        <SuccessModal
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

    const getModal = () => screen.getByRole('dialog', { name: 'Title' });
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
          ...SuccessModalDialogTheme,
          '--crm-ui-kit-base-modal-dialog-width': '777px',
        },
      });

      expect(getModal().closest('[data-crm-ui-kit-modal-overlay]')).toHaveStyle(
        { '--crm-ui-kit-base-modal-dialog-width': '777px' }
      );
    });

    it('should close itself with isDefaultOpen', async () => {
      render(
        <SuccessModal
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
