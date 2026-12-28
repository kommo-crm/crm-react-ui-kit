import React, { type ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';
import '@ui-kit/tests/unit/resizeObserver';

import { ErrorModal, ErrorModalTheme } from '..';

const RootWrapper = ({ children }: { children: ReactNode }) => (
  <ErrorModal.Root
    theme={ErrorModalTheme}
    isOpen
    onOpenChange={() => undefined}
  >
    {children}
  </ErrorModal.Root>
);

const DialogWrapper = ({ children }: { children: ReactNode }) => (
  <RootWrapper>
    <ErrorModal.Dialog>{children}</ErrorModal.Dialog>
  </RootWrapper>
);

describe('ErrorModal', () => {
  itFollowsComponentContract({
    component: ErrorModal.Dialog,
    displayName: 'ErrorModal.Dialog',
    props: {},
    wrapper: RootWrapper,
  });

  itFollowsComponentContract({
    component: ErrorModal.Header,
    displayName: 'ErrorModal.Header',
    props: {},
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: ErrorModal.HeaderTitle,
    displayName: 'ErrorModal.HeaderTitle',
    props: {},
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: ErrorModal.CloseCrossButton,
    displayName: 'ErrorModal.CloseCrossButton',
    props: { 'aria-label': 'Close' },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: ErrorModal.Footer,
    displayName: 'ErrorModal.Footer',
    props: {},
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: ErrorModal.FooterActions,
    displayName: 'ErrorModal.FooterActions',
    props: {},
    wrapper: DialogWrapper,
  });

  it('should be an alertdialog', () => {
    render(
      <DialogWrapper>
        <ErrorModal.HeaderTitle>Title</ErrorModal.HeaderTitle>
      </DialogWrapper>
    );

    const dialog = screen.getByRole('alertdialog', { name: 'Title' });

    expect(dialog).toBeInTheDocument();
  });

  it('should let the consumer change the role', () => {
    render(
      <RootWrapper>
        <ErrorModal.Dialog role="dialog" />
      </RootWrapper>
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('should close itself with isDefaultOpen', async () => {
    render(
      <ErrorModal.Root theme={ErrorModalTheme} isDefaultOpen>
        <ErrorModal.Dialog aria-label="Window" />
      </ErrorModal.Root>
    );

    const dialog = screen.getByLabelText('Window');

    await userEvent.keyboard('{Escape}');

    expect(dialog).not.toBeInTheDocument();
  });
});
