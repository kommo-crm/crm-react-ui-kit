import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import '@ui-kit/tests/unit/resizeObserver';

import {
  AlertModalDialogTheme,
  showAlertModal,
  type ShowAlertModalOptions,
} from '..';

const show = (options: Partial<ShowAlertModalOptions> = {}) => {
  let modal!: ReturnType<typeof showAlertModal>;

  act(() => {
    modal = showAlertModal({
      title: 'Title',
      description: 'Text',
      acceptText: 'Got it',
      closeLabel: 'Close',
      ...options,
    });
  });

  return { modal, user: userEvent.setup() };
};

const getModal = () => screen.getByRole('alertdialog', { name: 'Title' });
const queryModal = () => screen.queryByRole('alertdialog');
const getButton = (name: string) => screen.getByRole('button', { name });

describe('showAlertModal', () => {
  it('should show a description of zero', async () => {
    const { modal } = show({ description: 0 });

    expect(screen.getByText('0')).toBeInTheDocument();

    act(() => modal.close());
    await modal;
  });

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

  it('should close by the button', async () => {
    const { modal, user } = show();

    await user.click(getButton('Got it'));
    await modal;

    expect(queryModal()).not.toBeInTheDocument();
  });

  it('should put its own theme on the dialog', async () => {
    const { modal } = show({
      dialogTheme: {
        ...AlertModalDialogTheme,
        '--crm-ui-kit-base-modal-dialog-width': '777px',
      },
    });

    expect(getModal().closest('[data-crm-ui-kit-modal-overlay]')).toHaveStyle({
      '--crm-ui-kit-base-modal-dialog-width': '777px',
    });

    act(() => modal.close());
    await modal;
  });

  it('should render the description only with its text', async () => {
    const { modal } = show({ description: undefined });

    expect(getModal()).not.toHaveAttribute('aria-describedby');

    act(() => modal.close());
    await modal;

    const { modal: describedModal } = show();

    expect(getModal()).toHaveAccessibleDescription('Text');

    act(() => describedModal.close());
    await describedModal;
  });
});
