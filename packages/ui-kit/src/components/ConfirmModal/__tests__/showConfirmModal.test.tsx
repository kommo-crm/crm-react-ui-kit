import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import '@ui-kit/tests/unit/resizeObserver';

import {
  ButtonDangerPrimaryTheme,
  ButtonPrimaryTheme,
} from '@ui-kit/components/Button';

import {
  ConfirmModalDialogTheme,
  showConfirmModal,
  type ShowConfirmModalOptions,
} from '..';

const show = (options: Partial<ShowConfirmModalOptions> = {}) => {
  let modal!: ReturnType<typeof showConfirmModal>;

  act(() => {
    modal = showConfirmModal({
      title: 'Delete the pipeline?',
      description: 'All leads will move to the archive.',
      acceptText: 'Delete',
      cancelText: 'Cancel',
      closeLabel: 'Close',
      ...options,
    });
  });

  return { modal, user: userEvent.setup() };
};

const getModal = () => {
  return screen.getByRole('alertdialog', { name: 'Delete the pipeline?' });
};

const queryModal = () => screen.queryByRole('alertdialog');
const getButton = (name: string) => screen.getByRole('button', { name });

describe('showConfirmModal', () => {
  it('should show a description of zero', async () => {
    const { modal } = show({ description: 0 });

    expect(screen.getByText('0')).toBeInTheDocument();

    act(() => modal.close());
    await modal;
  });

  it('should name and describe the modal', async () => {
    const { modal } = show();

    expect(getModal()).toHaveAccessibleDescription(
      'All leads will move to the archive.'
    );

    act(() => modal.close());
    await modal;
  });

  it('should resolve with true when the action is accepted', async () => {
    const { modal, user } = show();

    await user.click(getButton('Delete'));

    await expect(modal).resolves.toBe(true);
    await waitFor(() => expect(queryModal()).not.toBeInTheDocument());
  });

  it.each([
    ['the button', () => userEvent.click(getButton('Cancel'))],
    ['the cross', () => userEvent.click(getButton('Close'))],
    ['Escape', () => userEvent.keyboard('{Escape}')],
  ])('should resolve with false when closed by %s', async (_, close) => {
    const { modal } = show();

    await close();

    await expect(modal).resolves.toBe(false);
    await waitFor(() => expect(queryModal()).not.toBeInTheDocument());
  });

  it('should not show the modal that is closed at once', async () => {
    let modal!: ReturnType<typeof showConfirmModal>;

    await act(async () => {
      modal = showConfirmModal({
        title: 'Delete the pipeline?',
        acceptText: 'Delete',
        cancelText: 'Cancel',
        closeLabel: 'Close',
      });
      modal.close();
    });

    await expect(modal).resolves.toBe(false);
    expect(queryModal()).not.toBeInTheDocument();
  });

  it('should accept an action that returns data', async () => {
    const { modal, user } = show({
      onAccept: () => Promise.resolve({ isDeleted: true }),
    });

    await user.click(getButton('Delete'));

    await expect(modal).resolves.toBe(true);
  });

  it('should resolve with false when closed from the code', async () => {
    const { modal } = show();

    act(() => modal.close());

    await expect(modal).resolves.toBe(false);
    expect(queryModal()).not.toBeInTheDocument();
  });

  it('should stay open until onAccept is done', async () => {
    let finish: () => void = () => undefined;

    const onSettle = jest.fn();
    const { modal, user } = show({
      onAccept: () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    });

    void modal.then(onSettle);

    await user.click(getButton('Delete'));

    expect(getButton('Delete')).toHaveClass('loading');
    expect(getButton('Cancel')).toBeDisabled();
    expect(getButton('Close')).toBeDisabled();

    await user.keyboard('{Escape}');

    expect(getModal()).toBeInTheDocument();
    expect(onSettle).not.toHaveBeenCalled();

    await act(async () => finish());

    await expect(modal).resolves.toBe(true);
    expect(queryModal()).not.toBeInTheDocument();
  });

  it('should close and reject when onAccept fails', async () => {
    const error = new Error('No connection');
    const { modal, user } = show({ onAccept: () => Promise.reject(error) });
    const onFail = jest.fn();

    modal.catch(onFail);
    await user.click(getButton('Delete'));
    await waitFor(() => expect(onFail).toHaveBeenCalledWith(error));

    expect(queryModal()).not.toBeInTheDocument();
  });

  it('should open several modals', async () => {
    const { modal: lower } = show();
    const { modal: upper, user } = show({ title: 'Upper' });

    await user.keyboard('{Escape}');
    await expect(upper).resolves.toBe(false);
    expect(getModal()).toBeInTheDocument();

    await user.keyboard('{Escape}');
    await expect(lower).resolves.toBe(false);
    expect(queryModal()).not.toBeInTheDocument();
  });

  it('should put its own theme on the dialog', async () => {
    const { modal } = show({
      dialogTheme: {
        ...ConfirmModalDialogTheme,
        '--crm-ui-kit-base-modal-dialog-width': '777px',
      },
    });

    expect(getModal().closest('[data-crm-ui-kit-modal-overlay]')).toHaveStyle({
      '--crm-ui-kit-base-modal-dialog-width': '777px',
    });

    act(() => modal.close());
    await modal;
  });

  it('should paint the button in the danger theme only with isDanger', async () => {
    const getBackground = () => {
      return getComputedStyle(getButton('Delete')).getPropertyValue(
        '--crm-ui-kit-button-background-color'
      );
    };

    const { modal } = show();

    expect(getBackground()).toBe(
      ButtonPrimaryTheme['--crm-ui-kit-button-background-color']
    );

    act(() => modal.close());
    await modal;

    const { modal: dangerModal } = show({ isDanger: true });

    expect(getBackground()).toBe(
      ButtonDangerPrimaryTheme['--crm-ui-kit-button-background-color']
    );

    act(() => dangerModal.close());
    await dangerModal;
  });
});
