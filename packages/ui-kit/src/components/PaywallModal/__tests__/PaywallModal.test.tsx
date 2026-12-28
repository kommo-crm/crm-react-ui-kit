import React, { type ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';
import '@ui-kit/tests/unit/resizeObserver';

import { PaywallModal, PaywallModalLargeTheme } from '..';

const RootWrapper = ({ children }: { children: ReactNode }) => (
  <PaywallModal.Root
    theme={PaywallModalLargeTheme}
    isOpen
    onOpenChange={() => undefined}
  >
    {children}
  </PaywallModal.Root>
);

const DialogWrapper = ({ children }: { children: ReactNode }) => (
  <RootWrapper>
    <PaywallModal.Dialog>{children}</PaywallModal.Dialog>
  </RootWrapper>
);

describe('PaywallModal', () => {
  itFollowsComponentContract({
    component: PaywallModal.Dialog,
    displayName: 'PaywallModal.Dialog',
    props: {},
    wrapper: RootWrapper,
  });

  itFollowsComponentContract({
    component: PaywallModal.Ribbon,
    displayName: 'PaywallModal.Ribbon',
    props: { label: 'Pro' },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: PaywallModal.Header,
    displayName: 'PaywallModal.Header',
    props: {},
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: PaywallModal.HeaderTitle,
    displayName: 'PaywallModal.HeaderTitle',
    props: {},
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: PaywallModal.Description,
    displayName: 'PaywallModal.Description',
    props: {},
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: PaywallModal.Content,
    displayName: 'PaywallModal.Content',
    props: {},
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: PaywallModal.AsideContent,
    displayName: 'PaywallModal.AsideContent',
    props: {},
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: PaywallModal.Footer,
    displayName: 'PaywallModal.Footer',
    props: {},
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: PaywallModal.FooterActions,
    displayName: 'PaywallModal.FooterActions',
    props: {},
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
        <PaywallModal.Header data-testid="header" />
      </DialogWrapper>
    );

    const plainClassName = screen.getByTestId('header').className;

    rerender(
      <DialogWrapper>
        <PaywallModal.Ribbon label="Pro plan" />
        <PaywallModal.Header data-testid="header" />
      </DialogWrapper>
    );

    expect(screen.getByTestId('header').className).not.toBe(plainClassName);

    rerender(
      <DialogWrapper>
        <PaywallModal.Ribbon label="Pro plan" />
        <PaywallModal.Header data-testid="header" />
        <PaywallModal.AsideContent />
      </DialogWrapper>
    );

    expect(screen.getByTestId('header').className).toBe(plainClassName);
  });

  it('should close itself with isDefaultOpen', async () => {
    render(
      <PaywallModal.Root theme={PaywallModalLargeTheme} isDefaultOpen>
        <PaywallModal.Dialog aria-label="Window" />
      </PaywallModal.Root>
    );

    const dialog = screen.getByLabelText('Window');

    await userEvent.keyboard('{Escape}');

    expect(dialog).not.toBeInTheDocument();
  });
});
