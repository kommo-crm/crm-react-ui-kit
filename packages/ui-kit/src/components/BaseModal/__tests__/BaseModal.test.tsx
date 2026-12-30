import React, { cloneElement, type ReactElement, type ReactNode } from 'react';
import { render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import { createAnimation } from '@ui-kit/tests/unit/createAnimation';
import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';
import '@ui-kit/tests/unit/resizeObserver';

import {
  BaseModal,
  BaseModalCrossCloseButtonTheme,
  BaseModalDialogTheme,
  useModalCenter,
} from '..';

interface RootWrapperProps {
  isOpen?: boolean;
  children: ReactNode;
}

const RootWrapper = ({ isOpen = true, children }: RootWrapperProps) => (
  <BaseModal.Root isOpen={isOpen} onOpenChange={() => undefined}>
    {children}
  </BaseModal.Root>
);

/**
 * The title has no styles, while the contract expects a class of the component
 * next to the custom one.
 */
const StyledWrapper = ({ children }: { children: ReactNode }) => {
  const part = children as ReactElement<{ className: string }>;

  return (
    <RootWrapper>
      {cloneElement(part, { className: `own ${part.props.className}` })}
    </RootWrapper>
  );
};

const getOverlay = () => {
  return document.querySelector('[data-crm-ui-kit-modal-overlay]');
};

/**
 * Keeps the closed window mounted until the end of the test.
 */
const playAnimation = () => {
  Object.assign(getOverlay() as Element, {
    getAnimations: () => [createAnimation()],
  });
};

describe('BaseModal', () => {
  itFollowsComponentContract({
    component: BaseModal.Dialog,
    displayName: 'BaseModal.Dialog',
    props: { theme: BaseModalDialogTheme },
    wrapper: RootWrapper,
  });

  itFollowsComponentContract({
    component: BaseModal.Title,
    displayName: 'BaseModal.Title',
    props: {},
    wrapper: StyledWrapper,
  });

  itFollowsComponentContract({
    component: BaseModal.Close,
    displayName: 'BaseModal.Close',
    props: { asChild: true, children: <button className="button" /> },
    wrapper: RootWrapper,
  });

  itFollowsComponentContract({
    component: BaseModal.CrossCloseButton,
    displayName: 'BaseModal.CrossCloseButton',
    props: { 'theme': BaseModalCrossCloseButtonTheme, 'aria-label': 'Close' },
    wrapper: RootWrapper,
  });

  it('should name the window and ask to close it by the button', async () => {
    const onOpenChange = jest.fn();
    const user = userEvent.setup();

    render(
      <BaseModal.Root isOpen onOpenChange={onOpenChange}>
        <BaseModal.Dialog theme={BaseModalDialogTheme}>
          <BaseModal.Title>Title</BaseModal.Title>
          <BaseModal.Close>Close</BaseModal.Close>
        </BaseModal.Dialog>
      </BaseModal.Root>
    );

    expect(screen.getByRole('dialog')).toHaveAccessibleName('Title');

    await user.click(screen.getByRole('button', { name: 'Close' }));

    expect(onOpenChange.mock.calls).toEqual([[false, { reason: 'close' }]]);
  });

  it('should ask to close the window by the cross', async () => {
    const onOpenChange = jest.fn();
    const user = userEvent.setup();

    render(
      <BaseModal.Root isOpen onOpenChange={onOpenChange}>
        <BaseModal.Dialog theme={BaseModalDialogTheme} aria-label="Window">
          <BaseModal.CrossCloseButton
            theme={BaseModalCrossCloseButtonTheme}
            aria-label="Close"
          />
        </BaseModal.Dialog>
      </BaseModal.Root>
    );

    await user.click(screen.getByRole('button', { name: 'Close' }));

    expect(onOpenChange.mock.calls).toEqual([[false, { reason: 'close' }]]);
  });

  it('should put the theme on the overlay', () => {
    render(
      <RootWrapper>
        <BaseModal.Dialog theme={BaseModalDialogTheme} />
      </RootWrapper>
    );

    const overlay = getOverlay();

    expect(overlay?.className).toContain('crm-ui-kit-theme-');
    expect(overlay).toContainElement(screen.getByRole('dialog'));
  });

  /**
   * Consumers render the window in jsdom, where the styles are not loaded. An
   * invalid padding would be reported to the console, which fails the test.
   */
  it('should keep its top edge without the styles', () => {
    render(
      <RootWrapper>
        <BaseModal.Dialog
          theme={BaseModalDialogTheme}
          aria-label="Window"
          isAutoCentered={false}
        />
      </RootWrapper>
    );

    expect(screen.getByRole('dialog').parentElement).toHaveStyle({
      paddingTop: '0px',
    });
  });

  it('should explain that useModalCenter is used outside of the window', () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation();

    expect(() => renderHook(useModalCenter)).toThrow(
      '`useModalCenter` must be used within `BaseModal.Dialog`'
    );

    consoleError.mockRestore();
  });

  it('should explain that a part is used outside of the root', () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation();

    expect(() =>
      render(<BaseModal.Dialog theme={BaseModalDialogTheme} />)
    ).toThrow('BaseModal.Dialog');

    consoleError.mockRestore();
  });

  describe('isLoading', () => {
    const renderDialog = (isLoading: boolean, isOpen = true) => (
      <RootWrapper isOpen={isOpen}>
        <BaseModal.Dialog
          theme={BaseModalDialogTheme}
          aria-label="Template"
          className="window"
          style={{ height: 300 }}
          isLoading={isLoading}
        >
          <BaseModal.Title>Welcome</BaseModal.Title>
          {/* eslint-disable-next-line jsx-a11y/no-autofocus */}
          <input aria-label="Name" autoFocus />
        </BaseModal.Dialog>
      </RootWrapper>
    );

    it('should show the loader instead of the window', () => {
      render(renderDialog(true));

      const dialog = screen.getByRole('dialog', { name: 'Template' });

      expect(dialog).toHaveAttribute('aria-busy', 'true');
      expect(dialog).not.toHaveClass('window');
      expect(dialog).not.toHaveStyle({ height: '300px' });
      expect(dialog).toHaveFocus();
      expect(screen.queryByLabelText('Name')).not.toBeInTheDocument();
    });

    it('should show the window in the same node when the loading ends', () => {
      const { rerender } = render(renderDialog(true));
      const loader = screen.getByRole('dialog');

      rerender(renderDialog(false));

      const dialog = screen.getByRole('dialog', { name: 'Welcome' });

      expect(dialog).toBe(loader);
      expect(dialog).toHaveClass('window');
      expect(dialog).toHaveStyle({ height: '300px' });
      expect(dialog).not.toHaveAttribute('aria-busy');
      expect(screen.getByLabelText('Name')).toHaveFocus();
    });

    it('should hide the spinner without waiting for the overlay to fade out', () => {
      const { rerender } = render(renderDialog(true));

      expect(getOverlay()?.querySelector('.spinner')).toBeInTheDocument();

      playAnimation();
      rerender(renderDialog(true, false));

      expect(getOverlay()).toHaveAttribute('data-state', 'closed');
      expect(getOverlay()?.querySelector('.spinner')).not.toBeInTheDocument();
    });

    it('should not mount the content that is ready after the closing', () => {
      const { rerender } = render(renderDialog(true));

      playAnimation();
      rerender(renderDialog(true, false));
      rerender(renderDialog(false, false));

      expect(screen.getByRole('dialog')).toHaveAttribute('aria-busy', 'true');
      expect(screen.queryByLabelText('Name')).not.toBeInTheDocument();

      rerender(renderDialog(false));

      expect(screen.getByLabelText('Name')).toBeInTheDocument();
    });

    it('should not hide the window that has already been shown', () => {
      const { rerender } = render(renderDialog(false));

      rerender(renderDialog(true));

      expect(screen.getByLabelText('Name')).toBeInTheDocument();
      expect(screen.getByRole('dialog')).not.toHaveAttribute('aria-busy');
    });
  });

  it('should close itself with isDefaultOpen', async () => {
    render(
      <BaseModal.Root isDefaultOpen>
        <BaseModal.Dialog theme={BaseModalDialogTheme} aria-label="Window" />
      </BaseModal.Root>
    );

    const dialog = screen.getByLabelText('Window');

    await userEvent.keyboard('{Escape}');

    expect(dialog).not.toBeInTheDocument();
  });
});
