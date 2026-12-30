import React, { type ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';

import {
  SideModal,
  SideModalCrossCloseButtonTheme,
  SideModalContentTheme,
  SideModalDialogTheme,
  SideModalFooterActionsTheme,
  SideModalFooterTheme,
  SideModalHeaderActionsTheme,
  SideModalHeaderTheme,
  SideModalTitleTheme,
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
    component: SideModal.CrossCloseButton,
    displayName: 'SideModal.CrossCloseButton',
    props: { 'theme': SideModalCrossCloseButtonTheme, 'aria-label': 'Close' },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: SideModal.Header,
    displayName: 'SideModal.Header',
    props: { theme: SideModalHeaderTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: SideModal.Title,
    displayName: 'SideModal.Title',
    props: { theme: SideModalTitleTheme },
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
          <SideModal.CrossCloseButton
            theme={SideModalCrossCloseButtonTheme}
            aria-label="Close"
          />
          <SideModal.Header theme={SideModalHeaderTheme}>
            <SideModal.Title theme={SideModalTitleTheme}>Title</SideModal.Title>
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
        <SideModal.CrossCloseButton
          theme={SideModalCrossCloseButtonTheme}
          aria-label="Close"
        />
        <SideModal.Header theme={SideModalHeaderTheme}>
          <SideModal.Title theme={SideModalTitleTheme}>Title</SideModal.Title>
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
        <SideModal.CrossCloseButton
          theme={SideModalCrossCloseButtonTheme}
          aria-label="Close"
        />
      </DialogWrapper>
    );

    expect(getPanel().className).not.toBe(panelClassName);

    rerender(<DialogWrapper>text</DialogWrapper>);

    expect(getPanel().className).toBe(panelClassName);
  });

  describe('isLoading', () => {
    const renderPanel = (isLoading: boolean) => (
      <SideModal.Root isOpen onOpenChange={() => undefined}>
        <SideModal.Dialog
          theme={SideModalDialogTheme}
          aria-label="Deal"
          className="panel-of-page"
          style={{ height: 300 }}
          isLoading={isLoading}
        >
          {/* eslint-disable-next-line jsx-a11y/no-autofocus */}
          <input aria-label="Name" autoFocus />
        </SideModal.Dialog>
      </SideModal.Root>
    );

    const getSpinner = () => document.querySelector('.spinner');

    it('should show the loader and then the panel in the same node', () => {
      const { rerender } = render(renderPanel(true));
      const loader = screen.getByRole('dialog', { name: 'Deal' });

      expect(loader).toHaveAttribute('aria-busy', 'true');
      expect(loader).not.toHaveClass('panel-of-page');
      expect(loader).not.toHaveStyle({ height: '300px' });
      expect(loader).toHaveFocus();
      expect(getSpinner()).toBeInTheDocument();
      expect(screen.queryByLabelText('Name')).not.toBeInTheDocument();

      rerender(renderPanel(false));

      expect(screen.getByRole('dialog', { name: 'Deal' })).toBe(loader);
      expect(loader).toHaveClass('panel-of-page');
      expect(loader).toHaveStyle({ height: '300px' });
      expect(loader).not.toHaveAttribute('aria-busy');
      expect(getSpinner()).not.toBeInTheDocument();
      expect(screen.getByLabelText('Name')).toHaveFocus();
    });

    it('should not hide the panel that has already been shown', () => {
      const { rerender } = render(renderPanel(false));

      rerender(renderPanel(true));

      expect(screen.getByLabelText('Name')).toBeInTheDocument();
      expect(getSpinner()).not.toBeInTheDocument();
    });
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
