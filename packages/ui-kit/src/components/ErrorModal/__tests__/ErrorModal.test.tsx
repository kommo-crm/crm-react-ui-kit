import React, { type ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';
import '@ui-kit/tests/unit/resizeObserver';

import {
  ErrorModal,
  ErrorModalCloseCrossButtonTheme,
  ErrorModalDialogTheme,
  ErrorModalFooterActionsTheme,
  ErrorModalFooterTheme,
  ErrorModalHeaderTheme,
  ErrorModalHeaderTitleTheme,
} from '..';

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
    component: ErrorModal.HeaderTitle,
    displayName: 'ErrorModal.HeaderTitle',
    props: { theme: ErrorModalHeaderTitleTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: ErrorModal.CloseCrossButton,
    displayName: 'ErrorModal.CloseCrossButton',
    props: { 'theme': ErrorModalCloseCrossButtonTheme, 'aria-label': 'Close' },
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

  it('should be an alertdialog', () => {
    render(
      <DialogWrapper>
        <ErrorModal.HeaderTitle theme={ErrorModalHeaderTitleTheme}>
          Title
        </ErrorModal.HeaderTitle>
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
});
