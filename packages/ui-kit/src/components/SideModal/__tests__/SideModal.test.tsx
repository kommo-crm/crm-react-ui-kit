import React, { type ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';

import { SideModal, SideModalTheme } from '..';

const RootWrapper = ({ children }: { children: ReactNode }) => (
  <SideModal.Root theme={SideModalTheme} isOpen onOpenChange={() => undefined}>
    {children}
  </SideModal.Root>
);

const DialogWrapper = ({ children }: { children: ReactNode }) => (
  <RootWrapper>
    <SideModal.Dialog>{children}</SideModal.Dialog>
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
    props: {},
    wrapper: RootWrapper,
  });

  itFollowsComponentContract({
    component: SideModal.CloseCrossButton,
    displayName: 'SideModal.CloseCrossButton',
    props: { 'aria-label': 'Close' },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: SideModal.Header,
    displayName: 'SideModal.Header',
    props: {},
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: SideModal.HeaderTitle,
    displayName: 'SideModal.HeaderTitle',
    props: {},
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: SideModal.HeaderActions,
    displayName: 'SideModal.HeaderActions',
    props: {},
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: SideModal.Content,
    displayName: 'SideModal.Content',
    props: {},
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: SideModal.Footer,
    displayName: 'SideModal.Footer',
    props: {},
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: SideModal.FooterActions,
    displayName: 'SideModal.FooterActions',
    props: {},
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
      <SideModal.Root theme={SideModalTheme} isOpen onOpenChange={onOpenChange}>
        <SideModal.Dialog>
          <SideModal.CloseCrossButton aria-label="Close" />
          <SideModal.Header>
            <SideModal.HeaderTitle>Title</SideModal.HeaderTitle>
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
        <SideModal.CloseCrossButton aria-label="Close" />
        <SideModal.Header>
          <SideModal.HeaderTitle>Title</SideModal.HeaderTitle>
        </SideModal.Header>
        <SideModal.Content>text</SideModal.Content>
        <SideModal.Footer>footer</SideModal.Footer>
      </DialogWrapper>
    );

    expect(getScrollArea()).toHaveTextContent(/^text$/);
  });

  it('should leave room for the cross only while it is rendered', () => {
    const { rerender } = render(<DialogWrapper>text</DialogWrapper>);

    const panelClassName = getPanel().className;

    rerender(
      <DialogWrapper>
        <SideModal.CloseCrossButton aria-label="Close" />
      </DialogWrapper>
    );

    expect(getPanel().className).not.toBe(panelClassName);

    rerender(<DialogWrapper>text</DialogWrapper>);

    expect(getPanel().className).toBe(panelClassName);
  });

  it('should close itself with isDefaultOpen', async () => {
    render(
      <SideModal.Root theme={SideModalTheme} isDefaultOpen>
        <SideModal.Dialog aria-label="Window" />
      </SideModal.Root>
    );

    const dialog = screen.getByLabelText('Window');

    await userEvent.keyboard('{Escape}');

    expect(dialog).not.toBeInTheDocument();
  });
});
