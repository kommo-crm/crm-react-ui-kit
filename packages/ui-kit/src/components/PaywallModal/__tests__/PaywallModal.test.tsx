import React, { type ReactNode } from 'react';
import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';
import '@ui-kit/tests/unit/resizeObserver';

import {
  PaywallModal,
  PaywallModalImageTheme,
  PaywallModalContentTheme,
  PaywallModalDescriptionTheme,
  PaywallModalDialogLargeTheme,
  PaywallModalDialogSmallTheme,
  PaywallModalFooterActionsTheme,
  PaywallModalFooterTheme,
  PaywallModalHeaderTheme,
  PaywallModalTitleTheme,
  PaywallModalRibbonTheme,
} from '..';
import { type PaywallModalWindowProps } from '../PaywallModal.props';

const RootWrapper = ({ children }: { children: ReactNode }) => (
  <PaywallModal.Root isOpen onOpenChange={() => undefined}>
    {children}
  </PaywallModal.Root>
);

const DialogWrapper = ({ children }: { children: ReactNode }) => (
  <RootWrapper>
    <PaywallModal.Dialog theme={PaywallModalDialogLargeTheme}>
      {children}
    </PaywallModal.Dialog>
  </RootWrapper>
);

describe('PaywallModal', () => {
  itFollowsComponentContract({
    component: PaywallModal.Dialog,
    displayName: 'PaywallModal.Dialog',
    props: { theme: PaywallModalDialogLargeTheme },
    wrapper: RootWrapper,
  });

  itFollowsComponentContract({
    component: PaywallModal.Ribbon,
    displayName: 'PaywallModal.Ribbon',
    props: { theme: PaywallModalRibbonTheme, children: 'Pro' },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: PaywallModal.Header,
    displayName: 'PaywallModal.Header',
    props: { theme: PaywallModalHeaderTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: PaywallModal.Title,
    displayName: 'PaywallModal.Title',
    props: { theme: PaywallModalTitleTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: PaywallModal.Description,
    displayName: 'PaywallModal.Description',
    props: { theme: PaywallModalDescriptionTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: PaywallModal.Content,
    displayName: 'PaywallModal.Content',
    props: { theme: PaywallModalContentTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: PaywallModal.Image,
    displayName: 'PaywallModal.Image',
    props: { theme: PaywallModalImageTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: PaywallModal.Footer,
    displayName: 'PaywallModal.Footer',
    props: { theme: PaywallModalFooterTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: PaywallModal.FooterActions,
    displayName: 'PaywallModal.FooterActions',
    props: { theme: PaywallModalFooterActionsTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: PaywallModal.Close,
    displayName: 'PaywallModal.Close',
    props: { asChild: true, children: <button className="button" /> },
    wrapper: DialogWrapper,
  });

  it('should leave room for the ribbon only while it stands above the header', () => {
    const { rerender } = render(
      <DialogWrapper>
        <PaywallModal.Header
          theme={PaywallModalHeaderTheme}
          data-testid="header"
        />
      </DialogWrapper>
    );

    const plainClassName = screen.getByTestId('header').className;

    rerender(
      <DialogWrapper>
        <PaywallModal.Ribbon theme={PaywallModalRibbonTheme}>
          Pro plan
        </PaywallModal.Ribbon>
        <PaywallModal.Header
          theme={PaywallModalHeaderTheme}
          data-testid="header"
        />
      </DialogWrapper>
    );

    expect(screen.getByTestId('header').className).not.toBe(plainClassName);

    rerender(
      <DialogWrapper>
        <PaywallModal.Ribbon theme={PaywallModalRibbonTheme}>
          Pro plan
        </PaywallModal.Ribbon>
        <PaywallModal.Header
          theme={PaywallModalHeaderTheme}
          data-testid="header"
        />
        <PaywallModal.Image theme={PaywallModalImageTheme} />
      </DialogWrapper>
    );

    expect(screen.getByTestId('header').className).toBe(plainClassName);
  });

  it('should close itself with isDefaultOpen', async () => {
    render(
      <PaywallModal.Root isDefaultOpen>
        <PaywallModal.Dialog
          theme={PaywallModalDialogLargeTheme}
          aria-label="Window"
        />
      </PaywallModal.Root>
    );

    const dialog = screen.getByLabelText('Window');

    await userEvent.keyboard('{Escape}');

    expect(dialog).not.toBeInTheDocument();
  });

  describe('ready window', () => {
    const renderModal = (props: Partial<PaywallModalWindowProps> = {}) => {
      const onOpenChange = jest.fn();

      render(
        <PaywallModal
          isOpen
          onOpenChange={onOpenChange}
          title="Title"
          description="Text"
          acceptText="Go to billing"
          cancelText="Later"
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

    it('should wait for the action of the main button', async () => {
      let finish!: () => void;

      const onCancel = jest.fn();
      const { onOpenChange, user } = renderModal({
        onAccept: () =>
          new Promise<void>((resolve) => {
            finish = resolve;
          }),
        onCancel,
      });

      await user.click(getButton('Go to billing'));

      expect(getButton('Go to billing')).toHaveClass('loading');
      expect(onOpenChange).not.toHaveBeenCalled();

      await act(async () => finish());

      expect(onOpenChange.mock.calls).toEqual([[false, { reason: 'accept' }]]);
      expect(onCancel).not.toHaveBeenCalled();
    });

    it('should accept by Enter', async () => {
      const onAccept = jest.fn();
      const { user } = renderModal({ onAccept });

      await user.keyboard('{Enter}');

      expect(onAccept).toHaveBeenCalledTimes(1);
    });

    it('should close by the second button and then call onCancel', async () => {
      const onAccept = jest.fn();
      const onCancel = jest.fn();
      const { onOpenChange, user } = renderModal({ onAccept, onCancel });

      await user.click(getButton('Later'));

      expect(onOpenChange.mock.calls).toEqual([[false, { reason: 'close' }]]);
      expect(onCancel).toHaveBeenCalledTimes(1);
      expect(onCancel.mock.invocationCallOrder[0]).toBeGreaterThan(
        onOpenChange.mock.invocationCallOrder[0]
      );
      expect(onAccept).not.toHaveBeenCalled();
    });

    it('should call neither of the buttons on Escape', async () => {
      const onAccept = jest.fn();
      const onCancel = jest.fn();
      const { onOpenChange, user } = renderModal({ onAccept, onCancel });

      await user.keyboard('{Escape}');

      expect(onOpenChange.mock.calls).toEqual([[false, { reason: 'escape' }]]);
      expect(onAccept).not.toHaveBeenCalled();
      expect(onCancel).not.toHaveBeenCalled();

      for (const button of screen.getAllByRole('button')) {
        await user.click(button);
      }

      expect(onAccept).toHaveBeenCalledTimes(1);
      expect(onCancel).toHaveBeenCalledTimes(1);
    });

    it('should render the ribbon and the second button only with their texts', () => {
      renderModal({ cancelText: undefined });

      expect(screen.getAllByRole('button')).toHaveLength(1);
      expect(getModal().querySelector('.ribbon')).not.toBeInTheDocument();

      cleanup();
      renderModal({ ribbonText: 'Pro plan' });

      expect(screen.getAllByRole('button')).toHaveLength(2);
      expect(getModal().querySelector('.ribbon')).toHaveTextContent('Pro plan');
    });

    it('should put its own theme on the dialog', () => {
      renderModal({
        dialogTheme: {
          ...PaywallModalDialogSmallTheme,
          '--crm-ui-kit-base-modal-dialog-width': '777px',
        },
      });

      expect(getModal().closest('[data-crm-ui-kit-modal-overlay]')).toHaveStyle(
        { '--crm-ui-kit-base-modal-dialog-width': '777px' }
      );
    });

    it('should close itself with isDefaultOpen', async () => {
      render(
        <PaywallModal
          isDefaultOpen
          title="Title"
          description="Text"
          acceptText="Go to billing"
          cancelText="Later"
        />
      );

      await userEvent.keyboard('{Escape}');

      expect(screen.queryByText('Title')).not.toBeInTheDocument();
    });
  });
});
