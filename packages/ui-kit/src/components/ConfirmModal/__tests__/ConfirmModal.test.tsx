import React, { type ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';
import '@ui-kit/tests/unit/resizeObserver';

import { ConfirmModal, ConfirmModalTheme } from '..';

const RootWrapper = ({ children }: { children: ReactNode }) => (
  <ConfirmModal.Root
    theme={ConfirmModalTheme}
    isOpen
    onOpenChange={() => undefined}
  >
    {children}
  </ConfirmModal.Root>
);

const DialogWrapper = ({ children }: { children: ReactNode }) => (
  <RootWrapper>
    <ConfirmModal.Dialog>{children}</ConfirmModal.Dialog>
  </RootWrapper>
);

describe('ConfirmModal', () => {
  itFollowsComponentContract({
    component: ConfirmModal.Dialog,
    displayName: 'ConfirmModal.Dialog',
    props: {},
    wrapper: RootWrapper,
  });

  itFollowsComponentContract({
    component: ConfirmModal.Header,
    displayName: 'ConfirmModal.Header',
    props: {},
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: ConfirmModal.HeaderTitle,
    displayName: 'ConfirmModal.HeaderTitle',
    props: {},
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: ConfirmModal.CloseCrossButton,
    displayName: 'ConfirmModal.CloseCrossButton',
    props: { 'aria-label': 'Close' },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: ConfirmModal.Description,
    displayName: 'ConfirmModal.Description',
    props: {},
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: ConfirmModal.Footer,
    displayName: 'ConfirmModal.Footer',
    props: {},
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: ConfirmModal.FooterActions,
    displayName: 'ConfirmModal.FooterActions',
    props: {},
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: ConfirmModal.Close,
    displayName: 'ConfirmModal.Close',
    props: { asChild: true, children: <button className="button" /> },
    wrapper: DialogWrapper,
  });

  it('should be an alertdialog with a description', () => {
    render(
      <DialogWrapper>
        <ConfirmModal.HeaderTitle>Title</ConfirmModal.HeaderTitle>
        <ConfirmModal.Description>Description</ConfirmModal.Description>
      </DialogWrapper>
    );

    const dialog = screen.getByRole('alertdialog', { name: 'Title' });

    expect(dialog).toHaveAccessibleDescription('Description');
  });

  it('should let the consumer change the role', () => {
    render(
      <RootWrapper>
        <ConfirmModal.Dialog role="dialog" />
      </RootWrapper>
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('should tell the cancellation from the confirmation', async () => {
    const onOpenChange = jest.fn();
    const onConfirm = jest.fn();
    const user = userEvent.setup();

    render(
      <ConfirmModal.Root
        theme={ConfirmModalTheme}
        isOpen
        onOpenChange={onOpenChange}
      >
        <ConfirmModal.Dialog>
          <button onClick={onConfirm}>Delete</button>
          <ConfirmModal.Close>Cancel</ConfirmModal.Close>
        </ConfirmModal.Dialog>
      </ConfirmModal.Root>
    );

    await user.click(screen.getByRole('button', { name: 'Delete' }));

    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onOpenChange).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(onOpenChange).toHaveBeenCalledWith(false, { reason: 'close' });
  });

  it('should close itself with isDefaultOpen', async () => {
    render(
      <ConfirmModal.Root theme={ConfirmModalTheme} isDefaultOpen>
        <ConfirmModal.Dialog aria-label="Window" />
      </ConfirmModal.Root>
    );

    const dialog = screen.getByLabelText('Window');

    await userEvent.keyboard('{Escape}');

    expect(dialog).not.toBeInTheDocument();
  });
});
