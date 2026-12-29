import React, { type ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';

import {
  SideModal,
  SideModalCloseCrossButtonTheme,
  SideModalContentTheme,
  SideModalDialogTheme,
  SideModalFooterActionsTheme,
  SideModalFooterTheme,
  SideModalHeaderActionsTheme,
  SideModalHeaderTheme,
  SideModalHeaderTitleTheme,
} from '..';

const RootWrapper = ({ children }: { children: ReactNode }) => (
  <SideModal.Root isOpen onOpenChange={() => undefined}>
    {children}
  </SideModal.Root>
);

const DialogWrapper = ({ children }: { children: ReactNode }) => (
  <RootWrapper>
    <SideModal.Dialog theme={SideModalDialogTheme}>{children}</SideModal.Dialog>
  </RootWrapper>
);

/**
 * `ScrollArea` watches its size, and jsdom has no `ResizeObserver`.
 */
class ResizeObserverMock {
  observe = jest.fn();
  unobserve = jest.fn();
  disconnect = jest.fn();
}

beforeAll(() => {
  window.ResizeObserver = ResizeObserverMock;
});

const getPanel = () => screen.getByRole('dialog');

const getScrollArea = () => {
  return getPanel().querySelector('[data-radix-scroll-area-viewport]');
};

describe('SideModal', () => {
  itFollowsComponentContract({
    component: SideModal.Dialog,
    displayName: 'SideModal.Dialog',
    props: { theme: SideModalDialogTheme },
    wrapper: RootWrapper,
  });

  itFollowsComponentContract({
    component: SideModal.CloseCrossButton,
    displayName: 'SideModal.CloseCrossButton',
    props: { 'theme': SideModalCloseCrossButtonTheme, 'aria-label': 'Close' },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: SideModal.Header,
    displayName: 'SideModal.Header',
    props: { theme: SideModalHeaderTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: SideModal.HeaderTitle,
    displayName: 'SideModal.HeaderTitle',
    props: { theme: SideModalHeaderTitleTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: SideModal.HeaderActions,
    displayName: 'SideModal.HeaderActions',
    props: { theme: SideModalHeaderActionsTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: SideModal.Content,
    displayName: 'SideModal.Content',
    props: { theme: SideModalContentTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: SideModal.Footer,
    displayName: 'SideModal.Footer',
    props: { theme: SideModalFooterTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: SideModal.FooterActions,
    displayName: 'SideModal.FooterActions',
    props: { theme: SideModalFooterActionsTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: SideModal.Close,
    displayName: 'SideModal.Close',
    props: { asChild: true, children: <button className="button" /> },
    wrapper: DialogWrapper,
  });

  it('should name the panel and close it by the cross', async () => {
    const onOpenChange = jest.fn();
    const user = userEvent.setup();

    render(
      <SideModal.Root isOpen onOpenChange={onOpenChange}>
        <SideModal.Dialog theme={SideModalDialogTheme}>
          <SideModal.CloseCrossButton
            theme={SideModalCloseCrossButtonTheme}
            aria-label="Close"
          />
          <SideModal.Header theme={SideModalHeaderTheme}>
            <SideModal.HeaderTitle theme={SideModalHeaderTitleTheme}>
              Title
            </SideModal.HeaderTitle>
          </SideModal.Header>
        </SideModal.Dialog>
      </SideModal.Root>
    );

    expect(getPanel()).toHaveAccessibleName('Title');

    await user.click(screen.getByRole('button', { name: 'Close' }));

    expect(onOpenChange).toHaveBeenCalledWith(false, { reason: 'close' });
  });

  it('should scroll the content only', () => {
    render(
      <DialogWrapper>
        <SideModal.CloseCrossButton
          theme={SideModalCloseCrossButtonTheme}
          aria-label="Close"
        />
        <SideModal.Header theme={SideModalHeaderTheme}>
          <SideModal.HeaderTitle theme={SideModalHeaderTitleTheme}>
            Title
          </SideModal.HeaderTitle>
        </SideModal.Header>
        <SideModal.Content theme={SideModalContentTheme}>
          text
        </SideModal.Content>
        <SideModal.Footer theme={SideModalFooterTheme}>footer</SideModal.Footer>
      </DialogWrapper>
    );

    expect(getScrollArea()).toHaveTextContent(/^text$/);
  });

  it('should leave room for the cross only while it is rendered', () => {
    const { rerender } = render(<DialogWrapper>text</DialogWrapper>);

    const panelClassName = getPanel().className;

    rerender(
      <DialogWrapper>
        <SideModal.CloseCrossButton
          theme={SideModalCloseCrossButtonTheme}
          aria-label="Close"
        />
      </DialogWrapper>
    );

    expect(getPanel().className).not.toBe(panelClassName);

    rerender(<DialogWrapper>text</DialogWrapper>);

    expect(getPanel().className).toBe(panelClassName);
  });

  it('should close itself with isDefaultOpen', async () => {
    render(
      <SideModal.Root isDefaultOpen>
        <SideModal.Dialog theme={SideModalDialogTheme} aria-label="Window" />
      </SideModal.Root>
    );

    const dialog = screen.getByLabelText('Window');

    await userEvent.keyboard('{Escape}');

    expect(dialog).not.toBeInTheDocument();
  });
});
