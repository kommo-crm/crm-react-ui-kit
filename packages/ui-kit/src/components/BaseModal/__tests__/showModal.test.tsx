import React, { lazy, useEffect } from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import { createAnimation } from '@ui-kit/tests/unit/createAnimation';
import '@ui-kit/tests/unit/resizeObserver';

import {
  BaseModal,
  BaseModalDialogTheme,
  showModal,
  type ShowModalOptions,
  type ShownModalProps,
} from '..';

interface DealModalProps extends ShownModalProps {
  name: string;
  onUnmount?: () => void;
}

const DealModal = (props: DealModalProps) => {
  const { isOpen, onOpenChange, name, onUnmount } = props;

  useEffect(() => onUnmount, [onUnmount]);

  return (
    <BaseModal.Root isOpen={isOpen} onOpenChange={onOpenChange}>
      <BaseModal.Dialog theme={BaseModalDialogTheme}>
        <BaseModal.Title>{name}</BaseModal.Title>
        <button onClick={() => onOpenChange(false, { reason: 'accept' })}>
          Save
        </button>
        <BaseModal.Close>Cancel</BaseModal.Close>
      </BaseModal.Dialog>
    </BaseModal.Root>
  );
};

const show = (props: Partial<DealModalProps> = {}) => {
  let modal!: ReturnType<typeof showModal>;

  act(() => {
    modal = showModal(DealModal, { name: 'Deal', ...props });
  });

  return { modal, user: userEvent.setup() };
};

const getButton = (name: string) => screen.getByRole('button', { name });
const queryModal = () => screen.queryByRole('dialog');

describe('showModal', () => {
  /**
   * The method is missing in jsdom, a test adds it.
   */
  afterEach(() => {
    Reflect.deleteProperty(Element.prototype, 'getAnimations');
  });

  it('should resolve with true when the modal is accepted', async () => {
    const { modal, user } = show();

    expect(screen.getByRole('dialog', { name: 'Deal' })).toBeInTheDocument();

    await user.click(getButton('Save'));

    await expect(modal).resolves.toBe(true);
    expect(queryModal()).not.toBeInTheDocument();
  });

  it.each([
    ['the button', () => userEvent.click(getButton('Cancel'))],
    ['Escape', () => userEvent.keyboard('{Escape}')],
  ])('should resolve with false when closed by %s', async (_, close) => {
    const { modal } = show();

    await close();

    await expect(modal).resolves.toBe(false);
    expect(queryModal()).not.toBeInTheDocument();
  });

  it('should resolve with false when closed from the code', async () => {
    const { modal } = show();

    act(() => modal.close());

    await expect(modal).resolves.toBe(false);
    expect(queryModal()).not.toBeInTheDocument();
  });

  it('should not show the modal that is closed at once', async () => {
    const Modal = jest.fn(DealModal);
    let modal!: ReturnType<typeof showModal>;

    await act(async () => {
      modal = showModal(Modal, { name: 'Deal' });
      modal.close();
    });

    await expect(modal).resolves.toBe(false);
    expect(Modal).not.toHaveBeenCalled();

    act(() => {
      modal = showModal(Modal, { name: 'Deal' });
    });

    expect(Modal).toHaveBeenCalled();

    act(() => modal.close());
  });

  it('should ignore close after the modal is closed', async () => {
    const onUnmount = jest.fn();
    const { modal, user } = show({ onUnmount });

    await user.click(getButton('Save'));
    await waitFor(() => expect(onUnmount).toHaveBeenCalled());

    act(() => modal.close());

    await expect(modal).resolves.toBe(true);
  });

  it('should take only false from the modal, with or without a reason', async () => {
    const OwnModal = ({
      isOpen,
      onOpenChange,
    }: {
      isOpen: boolean;
      onOpenChange: (isOpen: boolean) => void;
    }) => (
      <BaseModal.Root isOpen={isOpen} onOpenChange={onOpenChange}>
        <BaseModal.Dialog theme={BaseModalDialogTheme} aria-label="Deal">
          <button onClick={() => onOpenChange(true)}>Open</button>
          <button onClick={() => onOpenChange(false)}>Close</button>
        </BaseModal.Dialog>
      </BaseModal.Root>
    );

    let modal!: ReturnType<typeof showModal>;

    act(() => {
      modal = showModal(OwnModal, {});
    });

    await userEvent.click(getButton('Open'));

    expect(queryModal()).toBeInTheDocument();

    await userEvent.click(getButton('Close'));

    await expect(modal).resolves.toBe(false);
    expect(queryModal()).not.toBeInTheDocument();
  });

  it('should open several modals', async () => {
    const { modal: lower } = show({ name: 'Lower' });
    const { modal: upper, user } = show({ name: 'Upper' });

    await user.keyboard('{Escape}');
    await expect(upper).resolves.toBe(false);
    expect(screen.getByRole('dialog', { name: 'Lower' })).toBeInTheDocument();

    await user.keyboard('{Escape}');
    await expect(lower).resolves.toBe(false);
    expect(queryModal()).not.toBeInTheDocument();
  });

  it('should unmount the modal only after its exit animation', async () => {
    const animation = createAnimation();
    const onUnmount = jest.fn();

    Object.assign(Element.prototype, { getAnimations: () => [animation] });

    const { modal } = show({ onUnmount });

    act(() => modal.close());
    await modal;
    await act(() => new Promise((resolve) => setTimeout(resolve, 20)));

    expect(screen.getByText('Deal')).toBeInTheDocument();
    expect(onUnmount).not.toHaveBeenCalled();

    await act(async () => {
      animation.dispatchEvent(new Event('finish'));
    });
    await waitFor(() => expect(onUnmount).toHaveBeenCalledTimes(1));

    expect(screen.queryByText('Deal')).not.toBeInTheDocument();
  });

  it('should remove the root of a window that is not from the kit', async () => {
    const onUnmount = jest.fn();

    const PlainModal = ({ isOpen }: ShownModalProps) => {
      useEffect(() => onUnmount, []);

      return isOpen ? <p>Plain</p> : null;
    };

    let modal!: ReturnType<typeof showModal>;

    act(() => {
      modal = showModal(PlainModal, {});
    });

    expect(onUnmount).not.toHaveBeenCalled();

    act(() => modal.close());
    await modal;

    await waitFor(() => expect(onUnmount).toHaveBeenCalledTimes(1));
  });

  describe('with a lazy component', () => {
    const showLazy = (options?: ShowModalOptions) => {
      let resolve!: () => void;
      let reject!: (error: unknown) => void;

      const LazyModal = lazy(
        () =>
          new Promise<{ default: typeof DealModal }>(
            (nextResolve, nextReject) => {
              resolve = () => nextResolve({ default: DealModal });
              reject = nextReject;
            }
          )
      );

      let modal!: ReturnType<typeof showModal>;

      act(() => {
        modal = showModal(LazyModal, { name: 'Deal' }, options);
      });

      return { modal, resolve, reject };
    };

    it('should show a loader until the code is loaded', async () => {
      const { modal, resolve } = showLazy({ 'aria-label': 'Loading a deal' });

      expect(
        screen.getByRole('dialog', { name: 'Loading a deal' })
      ).toHaveAttribute('aria-busy', 'true');

      await act(async () => resolve());

      expect(
        await screen.findByRole('dialog', { name: 'Deal' })
      ).not.toHaveAttribute('aria-busy');

      act(() => modal.close());
      await modal;
    });

    it('should put the theme on the overlay of the loader', async () => {
      const { modal } = showLazy({
        theme: {
          ...BaseModalDialogTheme,
          '--crm-ui-kit-base-modal-dialog-overlay-left': '64px',
        },
      });

      expect(
        screen.getByRole('dialog').closest('[data-crm-ui-kit-modal-overlay]')
      ).toHaveStyle({ '--crm-ui-kit-base-modal-dialog-overlay-left': '64px' });

      act(() => modal.close());
      await modal;
    });

    it('should resolve with false when closed while the code is loading', async () => {
      const { modal, resolve } = showLazy();

      await userEvent.keyboard('{Escape}');

      await expect(modal).resolves.toBe(false);

      await act(async () => resolve());

      expect(queryModal()).not.toBeInTheDocument();
    });

    it('should close and reject when the code is not loaded', async () => {
      const consoleError = jest.spyOn(console, 'error').mockImplementation();
      const error = new Error('No connection');
      const { modal, reject } = showLazy();
      const onReject = jest.fn();

      modal.catch(onReject);
      await act(async () => reject(error));
      await waitFor(() => expect(onReject).toHaveBeenCalledWith(error));

      expect(queryModal()).not.toBeInTheDocument();

      consoleError.mockRestore();
    });
  });

  it('should not depend on the React tree of the page', async () => {
    const { unmount } = render(<p>Page</p>);
    const { modal } = show();

    unmount();

    expect(screen.getByRole('dialog', { name: 'Deal' })).toBeInTheDocument();

    act(() => modal.close());
    await modal;
  });
});
