import React, { type ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';
import '@ui-kit/tests/unit/resizeObserver';

import {
  ConfirmModal,
  ConfirmModalCloseCrossButtonTheme,
  ConfirmModalDescriptionTheme,
  ConfirmModalDialogTheme,
  ConfirmModalFooterActionsTheme,
  ConfirmModalFooterTheme,
  ConfirmModalHeaderTheme,
  ConfirmModalHeaderTitleTheme,
} from '..';

const RootWrapper = ({ children }: { children: ReactNode }) => (
  <ConfirmModal.Root isOpen onOpenChange={() => undefined}>
    {children}
  </ConfirmModal.Root>
);

const DialogWrapper = ({ children }: { children: ReactNode }) => (
  <RootWrapper>
    <ConfirmModal.Dialog theme={ConfirmModalDialogTheme}>
      {children}
    </ConfirmModal.Dialog>
  </RootWrapper>
);

describe('ConfirmModal', () => {
  itFollowsComponentContract({
    component: ConfirmModal.Dialog,
    displayName: 'ConfirmModal.Dialog',
    props: { theme: ConfirmModalDialogTheme },
    wrapper: RootWrapper,
  });

  itFollowsComponentContract({
    component: ConfirmModal.Header,
    displayName: 'ConfirmModal.Header',
    props: { theme: ConfirmModalHeaderTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: ConfirmModal.HeaderTitle,
    displayName: 'ConfirmModal.HeaderTitle',
    props: { theme: ConfirmModalHeaderTitleTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: ConfirmModal.CloseCrossButton,
    displayName: 'ConfirmModal.CloseCrossButton',
    props: {
      'theme': ConfirmModalCloseCrossButtonTheme,
      'aria-label': 'Close',
    },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: ConfirmModal.Description,
    displayName: 'ConfirmModal.Description',
    props: { theme: ConfirmModalDescriptionTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: ConfirmModal.Footer,
    displayName: 'ConfirmModal.Footer',
    props: { theme: ConfirmModalFooterTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: ConfirmModal.FooterActions,
    displayName: 'ConfirmModal.FooterActions',
    props: { theme: ConfirmModalFooterActionsTheme },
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
        <ConfirmModal.HeaderTitle theme={ConfirmModalHeaderTitleTheme}>
          Title
        </ConfirmModal.HeaderTitle>
        <ConfirmModal.Description theme={ConfirmModalDescriptionTheme}>
          Description
        </ConfirmModal.Description>
      </DialogWrapper>
    );

    const dialog = screen.getByRole('alertdialog', { name: 'Title' });

    expect(dialog).toHaveAccessibleDescription('Description');
  });

  it('should let the consumer change the role', () => {
    render(
      <RootWrapper>
        <ConfirmModal.Dialog theme={ConfirmModalDialogTheme} role="dialog" />
      </RootWrapper>
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('should tell the cancellation from the confirmation', async () => {
    const onOpenChange = jest.fn();
    const onConfirm = jest.fn();
    const user = userEvent.setup();

    render(
      <ConfirmModal.Root isOpen onOpenChange={onOpenChange}>
        <ConfirmModal.Dialog theme={ConfirmModalDialogTheme}>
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
      <ConfirmModal.Root isDefaultOpen>
        <ConfirmModal.Dialog
          theme={ConfirmModalDialogTheme}
          aria-label="Window"
        />
      </ConfirmModal.Root>
    );

    const dialog = screen.getByLabelText('Window');

    await userEvent.keyboard('{Escape}');

    expect(dialog).not.toBeInTheDocument();
  });
});
