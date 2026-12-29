import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import '@ui-kit/tests/unit/resizeObserver';

import {
  ErrorModalDialogTheme,
  showErrorModal,
  type ShowErrorModalOptions,
} from '..';

const show = (options: Partial<ShowErrorModalOptions> = {}) => {
  let modal!: ReturnType<typeof showErrorModal>;

  act(() => {
    modal = showErrorModal({
      title: 'Title',
      closeLabel: 'Close',
      ...options,
    });
  });

  return { modal, user: userEvent.setup() };
};

const getModal = () => screen.getByRole('alertdialog', { name: 'Title' });
const queryModal = () => screen.queryByRole('alertdialog');
const getButton = (name: string) => screen.getByRole('button', { name });

describe('showErrorModal', () => {
  it('should resolve when the modal is closed by the user', async () => {
    const { modal, user } = show();

    expect(getModal()).toBeInTheDocument();

    await user.click(getButton('Close'));
    await modal;

    expect(queryModal()).not.toBeInTheDocument();
  });

  it('should close from the code', async () => {
    const { modal } = show();

    act(() => modal.close());
    await modal;

    expect(queryModal()).not.toBeInTheDocument();
  });

  it('should render the button only with its text', async () => {
    const { modal } = show();

    expect(screen.getAllByRole('button')).toHaveLength(1);

    act(() => modal.close());
    await modal;
  });

  it('should close by the button and call onAction', async () => {
    const onAction = jest.fn();
    const { modal, user } = show({ actionText: 'Go', onAction });

    await user.click(getButton('Go'));
    await modal;

    expect(queryModal()).not.toBeInTheDocument();
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it('should put its own theme on the dialog', async () => {
    const { modal } = show({
      dialogTheme: {
        ...ErrorModalDialogTheme,
        '--crm-ui-kit-base-modal-dialog-width': '777px',
      },
    });

    expect(getModal().closest('[data-crm-ui-kit-modal-overlay]')).toHaveStyle({
      '--crm-ui-kit-base-modal-dialog-width': '777px',
    });

    act(() => modal.close());
    await modal;
  });
});
