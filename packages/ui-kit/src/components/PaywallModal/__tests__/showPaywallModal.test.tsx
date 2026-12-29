import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import '@ui-kit/tests/unit/resizeObserver';

import {
  PaywallModalDialogSmallTheme,
  showPaywallModal,
  type ShowPaywallModalOptions,
} from '..';

const show = (options: Partial<ShowPaywallModalOptions> = {}) => {
  let modal!: ReturnType<typeof showPaywallModal>;

  act(() => {
    modal = showPaywallModal({
      title: 'Title',
      acceptText: 'Go to billing',
      cancelText: 'Close',
      ...options,
    });
  });

  return { modal, user: userEvent.setup() };
};

const getModal = () => screen.getByRole('dialog', { name: 'Title' });
const queryModal = () => screen.queryByRole('dialog');
const getButton = (name: string) => screen.getByRole('button', { name });

describe('showPaywallModal', () => {
  it('should close by the main button and call only onAccept', async () => {
    const onAccept = jest.fn();
    const onCancel = jest.fn();
    const { modal, user } = show({ onAccept, onCancel });

    await user.click(getButton('Go to billing'));
    await modal;

    expect(queryModal()).not.toBeInTheDocument();
    expect(onAccept).toHaveBeenCalledTimes(1);
    expect(onCancel).not.toHaveBeenCalled();
  });

  it('should close by the second button and call only onCancel', async () => {
    const onAccept = jest.fn();
    const onCancel = jest.fn();
    const { modal, user } = show({ onAccept, onCancel });

    await user.click(getButton('Close'));
    await modal;

    expect(queryModal()).not.toBeInTheDocument();
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onAccept).not.toHaveBeenCalled();
  });

  it('should close on Escape without calling the buttons', async () => {
    const onAccept = jest.fn();
    const onCancel = jest.fn();
    const { modal, user } = show({ onAccept, onCancel });

    await user.keyboard('{Escape}');
    await modal;

    expect(queryModal()).not.toBeInTheDocument();
    expect(onAccept).not.toHaveBeenCalled();
    expect(onCancel).not.toHaveBeenCalled();

    show({ onAccept, onCancel });

    await user.click(getButton('Close'));
    show({ onAccept, onCancel });
    await user.click(getButton('Go to billing'));

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onAccept).toHaveBeenCalledTimes(1);
  });

  it('should close from the code', async () => {
    const { modal } = show();

    act(() => modal.close());
    await modal;

    expect(queryModal()).not.toBeInTheDocument();
  });

  it('should render the optional parts only with their texts', async () => {
    const { modal } = show({ cancelText: undefined });

    expect(getModal()).not.toHaveAttribute('aria-describedby');
    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(screen.queryByText('Pro plan')).not.toBeInTheDocument();

    act(() => modal.close());
    await modal;

    const { modal: fullModal } = show({
      ribbonLabel: 'Pro plan',
      description: 0,
    });

    expect(getModal()).toHaveAccessibleDescription('0');
    expect(screen.getAllByRole('button')).toHaveLength(2);
    expect(screen.getByText('Pro plan')).toBeInTheDocument();

    act(() => fullModal.close());
    await fullModal;
  });

  it('should put its own theme on the dialog', async () => {
    const { modal } = show({
      dialogTheme: {
        ...PaywallModalDialogSmallTheme,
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
