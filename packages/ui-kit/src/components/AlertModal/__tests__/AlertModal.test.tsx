import React, { type ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';
import '@ui-kit/tests/unit/resizeObserver';

import {
  AlertModal,
  AlertModalCloseCrossButtonTheme,
  AlertModalDescriptionTheme,
  AlertModalDialogTheme,
  AlertModalFooterActionsTheme,
  AlertModalFooterTheme,
  AlertModalHeaderTheme,
  AlertModalHeaderTitleTheme,
} from '..';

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
    component: AlertModal.HeaderTitle,
    displayName: 'AlertModal.HeaderTitle',
    props: { theme: AlertModalHeaderTitleTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: AlertModal.CloseCrossButton,
    displayName: 'AlertModal.CloseCrossButton',
    props: { 'theme': AlertModalCloseCrossButtonTheme, 'aria-label': 'Close' },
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
        <AlertModal.HeaderTitle theme={AlertModalHeaderTitleTheme}>
          Title
        </AlertModal.HeaderTitle>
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
});
