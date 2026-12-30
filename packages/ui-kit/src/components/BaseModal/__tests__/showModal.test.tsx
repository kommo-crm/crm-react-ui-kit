import React, { lazy, useEffect } from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import { emitPageChange } from '@kommo-crm/page-layers/PageChange';

import { ErrorModal } from '@ui-kit/components/ErrorModal';
import { createAnimation } from '@ui-kit/tests/unit/createAnimation';
import '@ui-kit/tests/unit/resizeObserver';

import {
  BaseModal,
  BaseModalDialogTheme,
  showModal,
  type OpenedModal,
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

const show = (
  props: Partial<DealModalProps> = {},
  options?: ShowModalOptions
) => {
  const onClose = jest.fn();
  let modal!: OpenedModal;

  act(() => {
    modal = showModal(
      DealModal,
      { name: 'Deal', ...props },
      { onClose, ...options }
    );
  });

  return { modal, onClose, user: userEvent.setup() };
};

/**
 * `onClose` is called a microtask later.
 */
const closeFromCode = (modal: OpenedModal) => act(async () => modal.close());

const getButton = (name: string) => screen.getByRole('button', { name });
const queryModal = () => screen.queryByRole('dialog');

describe('showModal', () => {
  /**
   * The method is missing in jsdom, a test adds it.
   */
  afterEach(() => {
    Reflect.deleteProperty(Element.prototype, 'getAnimations');
  });

  it('should call onClose once when the modal is accepted', async () => {
    const { modal, onClose, user } = show();

    expect(screen.getByRole('dialog', { name: 'Deal' })).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();

    await user.click(getButton('Save'));

    expect(queryModal()).not.toBeInTheDocument();
    expect(onClose).toHaveBeenCalledTimes(1);

    await closeFromCode(modal);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['the button', () => userEvent.click(getButton('Cancel'))],
    ['Escape', () => userEvent.keyboard('{Escape}')],
    ['a change of the page', () => act(async () => emitPageChange())],
  ])('should call onClose when closed by %s', async (_, close) => {
    const { onClose } = show();

    await close();

    expect(queryModal()).not.toBeInTheDocument();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('should call onClose when closed from the code', async () => {
    const { modal, onClose } = show();

    await closeFromCode(modal);

    expect(queryModal()).not.toBeInTheDocument();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('should call onClose after the callback of the button', async () => {
    const calls: string[] = [];

    act(() => {
      showModal(
        ErrorModal,
        {
          title: 'Error',
          closeLabel: 'Close',
          actionText: 'Try again',
          onAction: () => calls.push('onAction'),
        },
        { onClose: () => calls.push('onClose') }
      );
    });

    await userEvent.click(getButton('Try again'));

    expect(calls).toEqual(['onAction', 'onClose']);
  });

  it('should not show the modal that is closed at once', async () => {
    const Modal = jest.fn(DealModal);
    const onClose = jest.fn();

    await act(async () => {
      showModal(Modal, { name: 'Deal' }, { onClose }).close();
    });

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(Modal).not.toHaveBeenCalled();

    let modal!: OpenedModal;

    act(() => {
      modal = showModal(Modal, { name: 'Deal' });
    });

    expect(Modal).toHaveBeenCalled();

    await closeFromCode(modal);
  });

  describe('onCloseRequest', () => {
    it.each([
      ['the button', () => userEvent.click(getButton('Cancel'))],
      ['Escape', () => userEvent.keyboard('{Escape}')],
    ])('should ask before closing by %s', async (_, close) => {
      const onUnmount = jest.fn();
      const onCloseRequest = jest.fn(() => false);
      const { onClose } = show({ onUnmount }, { onCloseRequest });

      await close();

      expect(onCloseRequest).toHaveBeenCalledTimes(1);
      expect(queryModal()).toBeInTheDocument();
      expect(onUnmount).not.toHaveBeenCalled();
      expect(onClose).not.toHaveBeenCalled();

      onCloseRequest.mockReturnValue(true);
      await close();

      expect(onCloseRequest).toHaveBeenCalledTimes(2);
      expect(queryModal()).not.toBeInTheDocument();
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it.each([
      ['is accepted', () => userEvent.click(getButton('Save'))],
      ['loses its page', () => act(async () => emitPageChange())],
    ])('should not ask when the modal %s', async (_, close) => {
      const onCloseRequest = jest.fn(() => false);

      show({}, { onCloseRequest });
      await close();

      expect(onCloseRequest).not.toHaveBeenCalled();
      expect(queryModal()).not.toBeInTheDocument();
    });

    it('should not ask when closed from the code', async () => {
      const onCloseRequest = jest.fn(() => false);
      const { modal } = show({}, { onCloseRequest });

      await closeFromCode(modal);

      expect(onCloseRequest).not.toHaveBeenCalled();
      expect(queryModal()).not.toBeInTheDocument();
    });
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

    const onClose = jest.fn();

    act(() => {
      showModal(OwnModal, {}, { onClose });
    });

    await userEvent.click(getButton('Open'));

    expect(queryModal()).toBeInTheDocument();

    await userEvent.click(getButton('Close'));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(queryModal()).not.toBeInTheDocument();
  });

  it('should open several modals', async () => {
    const { onClose: onLowerClose } = show({ name: 'Lower' });
    const { onClose: onUpperClose, user } = show({ name: 'Upper' });

    await user.keyboard('{Escape}');
    expect(onUpperClose).toHaveBeenCalledTimes(1);
    expect(onLowerClose).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog', { name: 'Lower' })).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(onLowerClose).toHaveBeenCalledTimes(1);
    expect(queryModal()).not.toBeInTheDocument();
  });

  it('should unmount the modal only after its exit animation', async () => {
    const animation = createAnimation();
    const onUnmount = jest.fn();

    Object.assign(Element.prototype, { getAnimations: () => [animation] });

    const { modal, onClose } = show({ onUnmount });

    await closeFromCode(modal);
    expect(onClose).toHaveBeenCalledTimes(1);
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

    let modal!: OpenedModal;

    act(() => {
      modal = showModal(PlainModal, {});
    });

    expect(onUnmount).not.toHaveBeenCalled();

    await closeFromCode(modal);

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

      let modal!: OpenedModal;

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

      await closeFromCode(modal);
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

      await closeFromCode(modal);
    });

    it.each([
      ['Escape', () => userEvent.keyboard('{Escape}')],
      ['a change of the page', () => act(async () => emitPageChange())],
    ])(
      'should not open the modal after %s during loading',
      async (_, close) => {
        const onClose = jest.fn();
        const { resolve } = showLazy({ onClose });

        await close();

        expect(queryModal()).not.toBeInTheDocument();
        expect(onClose).toHaveBeenCalledTimes(1);

        await act(async () => resolve());

        expect(queryModal()).not.toBeInTheDocument();
      }
    );

    it('should close and not hide the error when the code is not loaded', async () => {
      const consoleError = jest.spyOn(console, 'error').mockImplementation();
      const onClose = jest.fn();
      const onError = jest.fn((event: ErrorEvent) => event.preventDefault());
      const error = new Error('No connection');

      window.addEventListener('error', onError);

      const { reject } = showLazy({ onClose });

      await act(async () => reject(error));
      await waitFor(() => {
        expect(onError).toHaveBeenCalledWith(
          expect.objectContaining({ error })
        );
      });

      expect(onClose).toHaveBeenCalledTimes(1);
      expect(queryModal()).not.toBeInTheDocument();

      window.removeEventListener('error', onError);
      consoleError.mockRestore();
    });
  });

  it('should not depend on the React tree of the page', async () => {
    const { unmount } = render(<p>Page</p>);
    const { modal } = show();

    unmount();

    expect(screen.getByRole('dialog', { name: 'Deal' })).toBeInTheDocument();

    await closeFromCode(modal);
  });
});
