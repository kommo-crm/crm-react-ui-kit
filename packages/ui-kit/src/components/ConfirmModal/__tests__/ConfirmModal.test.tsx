import React, { type ReactNode } from 'react';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';
import '@ui-kit/tests/unit/resizeObserver';

import {
  ButtonDangerPrimaryTheme,
  ButtonPrimaryTheme,
} from '@ui-kit/components/Button';

import {
  type AcceptAction,
  ConfirmModal,
  ConfirmModalCrossCloseButtonTheme,
  ConfirmModalDescriptionTheme,
  ConfirmModalDialogTheme,
  ConfirmModalFooterActionsTheme,
  ConfirmModalFooterTheme,
  ConfirmModalHeaderTheme,
  ConfirmModalTitleTheme,
} from '..';
import { type ConfirmModalWindowProps } from '../ConfirmModal.props';

const createDeferred = () => {
  let resolve!: (value: unknown) => void;

  const promise = new Promise<unknown>((nextResolve) => {
    resolve = nextResolve;
  });

  return { promise, resolve };
};

const RootWrapper = ({ children }: { children: ReactNode }) => (
  <ConfirmModal.Root isOpen onOpenChange={() => undefined}>
    {children}
  </ConfirmModal.Root>
);

const DialogWrapper = ({ children }: { children: ReactNode }) => (
  <RootWrapper>
    <ConfirmModal.Dialog theme={ConfirmModalDialogTheme}>
      {children}
    </ConfirmModal.Dialog>
  </RootWrapper>
);

describe('ConfirmModal', () => {
  itFollowsComponentContract({
    component: ConfirmModal.Dialog,
    displayName: 'ConfirmModal.Dialog',
    props: { theme: ConfirmModalDialogTheme },
    wrapper: RootWrapper,
  });

  itFollowsComponentContract({
    component: ConfirmModal.Header,
    displayName: 'ConfirmModal.Header',
    props: { theme: ConfirmModalHeaderTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: ConfirmModal.Title,
    displayName: 'ConfirmModal.Title',
    props: { theme: ConfirmModalTitleTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: ConfirmModal.CrossCloseButton,
    displayName: 'ConfirmModal.CrossCloseButton',
    props: {
      'theme': ConfirmModalCrossCloseButtonTheme,
      'aria-label': 'Close',
    },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: ConfirmModal.Description,
    displayName: 'ConfirmModal.Description',
    props: { theme: ConfirmModalDescriptionTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: ConfirmModal.Footer,
    displayName: 'ConfirmModal.Footer',
    props: { theme: ConfirmModalFooterTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: ConfirmModal.FooterActions,
    displayName: 'ConfirmModal.FooterActions',
    props: { theme: ConfirmModalFooterActionsTheme },
    wrapper: DialogWrapper,
  });

  itFollowsComponentContract({
    component: ConfirmModal.Close,
    displayName: 'ConfirmModal.Close',
    props: { asChild: true, children: <button className="button" /> },
    wrapper: DialogWrapper,
  });

  it('should be an alertdialog with a description', () => {
    render(
      <DialogWrapper>
        <ConfirmModal.Title theme={ConfirmModalTitleTheme}>
          Title
        </ConfirmModal.Title>
        <ConfirmModal.Description theme={ConfirmModalDescriptionTheme}>
          Description
        </ConfirmModal.Description>
      </DialogWrapper>
    );

    const dialog = screen.getByRole('alertdialog', { name: 'Title' });

    expect(dialog).toHaveAccessibleDescription('Description');
  });

  it('should let the consumer change the role', () => {
    render(
      <RootWrapper>
        <ConfirmModal.Dialog theme={ConfirmModalDialogTheme} role="dialog" />
      </RootWrapper>
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('should tell the cancellation from the confirmation', async () => {
    const onOpenChange = jest.fn();
    const onConfirm = jest.fn();
    const user = userEvent.setup();

    render(
      <ConfirmModal.Root isOpen onOpenChange={onOpenChange}>
        <ConfirmModal.Dialog theme={ConfirmModalDialogTheme}>
          <button onClick={onConfirm}>Delete</button>
          <ConfirmModal.Close>Cancel</ConfirmModal.Close>
        </ConfirmModal.Dialog>
      </ConfirmModal.Root>
    );

    await user.click(screen.getByRole('button', { name: 'Delete' }));

    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onOpenChange).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(onOpenChange).toHaveBeenCalledWith(false, { reason: 'close' });
  });

  it('should close itself with isDefaultOpen', async () => {
    render(
      <ConfirmModal.Root isDefaultOpen>
        <ConfirmModal.Dialog
          theme={ConfirmModalDialogTheme}
          aria-label="Window"
        />
      </ConfirmModal.Root>
    );

    const dialog = screen.getByLabelText('Window');

    await userEvent.keyboard('{Escape}');

    expect(dialog).not.toBeInTheDocument();
  });

  describe('ready window', () => {
    const renderModal = (props: Partial<ConfirmModalWindowProps> = {}) => {
      const onOpenChange = jest.fn();

      render(
        <ConfirmModal
          isOpen
          onOpenChange={onOpenChange}
          title="Title"
          description="Text"
          acceptText="Delete"
          cancelText="Cancel"
          closeLabel="Close"
          {...props}
        />
      );

      return { onOpenChange, user: userEvent.setup() };
    };

    const getModal = () => screen.getByRole('alertdialog', { name: 'Title' });
    const getButton = (name: string) => screen.getByRole('button', { name });

    it('should render the description only with its text', () => {
      renderModal({ description: undefined });

      expect(getModal()).not.toHaveAttribute('aria-describedby');
    });

    it('should show a description of zero', () => {
      renderModal({ description: 0 });

      expect(getModal()).toHaveAccessibleDescription('0');
    });

    it('should ask to close it by the main button', async () => {
      const { onOpenChange, user } = renderModal();

      await user.click(getButton('Delete'));

      expect(onOpenChange.mock.calls).toEqual([[false, { reason: 'accept' }]]);
    });

    it.each(['Cancel', 'Close'])(
      'should not run the action by the button %s',
      async (name) => {
        const onAccept = jest.fn();
        const { onOpenChange, user } = renderModal({ onAccept });

        await user.click(getButton(name));

        expect(onOpenChange.mock.calls).toEqual([[false, { reason: 'close' }]]);
        expect(onAccept).not.toHaveBeenCalled();

        await user.click(getButton('Delete'));

        expect(onAccept).toHaveBeenCalledTimes(1);
      }
    );

    it('should show a loader and stay open until the action is done', async () => {
      const action = createDeferred();
      const onAccept = jest.fn(() => action.promise);
      const { onOpenChange, user } = renderModal({ onAccept });

      await user.click(getButton('Delete'));

      expect(getButton('Delete')).toHaveClass('loading');

      act(() => getModal().focus());
      await user.keyboard('{Enter}');

      expect(onAccept).toHaveBeenCalledTimes(1);
      expect(onOpenChange).not.toHaveBeenCalled();

      await act(async () => action.resolve({ isDeleted: true }));

      expect(onOpenChange.mock.calls).toEqual([[false, { reason: 'accept' }]]);
    });

    it.each<[string, AcceptAction]>([
      ['a value', () => false],
      ['a promise', () => Promise.resolve(false)],
    ])('should stay open when the action gives false as %s', async (_, run) => {
      const onAccept = jest.fn(run);
      const { onOpenChange, user } = renderModal({ onAccept });

      await user.click(getButton('Delete'));
      await user.click(getButton('Delete'));

      expect(onAccept).toHaveBeenCalledTimes(2);
      expect(onOpenChange).not.toHaveBeenCalled();
      expect(getButton('Delete')).not.toHaveClass('loading');

      onAccept.mockReturnValue(true);
      await user.click(getButton('Delete'));

      expect(onOpenChange.mock.calls).toEqual([[false, { reason: 'accept' }]]);
    });

    it('should close during the action and drop its result', async () => {
      const lateAction = createDeferred();
      const nextAction = createDeferred();
      const onOpenChange = jest.fn();
      const user = userEvent.setup();

      const onAccept = jest
        .fn()
        .mockReturnValueOnce(lateAction.promise)
        .mockReturnValueOnce(nextAction.promise);

      const renderWindow = (isOpen: boolean) => (
        <ConfirmModal
          isOpen={isOpen}
          onOpenChange={onOpenChange}
          title="Title"
          acceptText="Delete"
          cancelText="Cancel"
          closeLabel="Close"
          onAccept={onAccept}
        />
      );

      const { rerender } = render(renderWindow(true));

      await user.click(getButton('Delete'));
      await user.keyboard('{Escape}');

      expect(onOpenChange.mock.calls).toEqual([[false, { reason: 'escape' }]]);

      rerender(renderWindow(false));
      rerender(renderWindow(true));

      expect(getButton('Delete')).not.toHaveClass('loading');

      await user.click(getButton('Delete'));
      await act(async () => lateAction.resolve(true));

      expect(getButton('Delete')).toHaveClass('loading');
      expect(onOpenChange).toHaveBeenCalledTimes(1);

      await act(async () => nextAction.resolve(true));

      expect(onOpenChange).toHaveBeenLastCalledWith(false, {
        reason: 'accept',
      });
    });

    it('should close through the latest onOpenChange', async () => {
      const action = createDeferred();
      const onOpenChange = jest.fn();
      const nextOnOpenChange = jest.fn();

      const renderWindow = (props: { onOpenChange: jest.Mock }) => (
        <ConfirmModal
          {...props}
          isOpen
          title="Title"
          acceptText="Delete"
          cancelText="Cancel"
          closeLabel="Close"
          onAccept={() => action.promise}
        />
      );

      const { rerender } = render(renderWindow({ onOpenChange }));

      await userEvent.click(getButton('Delete'));
      rerender(renderWindow({ onOpenChange: nextOnOpenChange }));
      await act(async () => action.resolve(true));

      expect(onOpenChange).not.toHaveBeenCalled();
      expect(nextOnOpenChange).toHaveBeenCalledTimes(1);
    });

    it('should accept by Enter only while no control is focused', async () => {
      const onAccept = jest.fn();
      const { user } = renderModal({ onAccept });

      expect(getModal()).toHaveFocus();

      /**
       * The Enter that opened the modal is still held.
       */
      fireEvent.keyDown(getModal(), { key: 'Enter', repeat: true });
      fireEvent.keyDown(getButton('Close'), { key: 'Enter' });

      expect(onAccept).not.toHaveBeenCalled();

      await user.keyboard('{Enter}');

      expect(onAccept).toHaveBeenCalledTimes(1);
    });

    it('should not pass the Enter that accepts to the control behind', () => {
      renderModal();

      const isPassedOn = fireEvent.keyDown(getModal(), { key: 'Enter' });

      expect(isPassedOn).toBe(false);
    });

    it('should paint the button in the danger theme only with isDanger', () => {
      const getBackground = () => {
        return getComputedStyle(getButton('Delete')).getPropertyValue(
          '--crm-ui-kit-button-background-color'
        );
      };

      renderModal();

      expect(getBackground()).toBe(
        ButtonPrimaryTheme['--crm-ui-kit-button-background-color']
      );

      cleanup();
      renderModal({ isDanger: true });

      expect(getBackground()).toBe(
        ButtonDangerPrimaryTheme['--crm-ui-kit-button-background-color']
      );
    });

    it('should put its own theme on the dialog', () => {
      renderModal({
        dialogTheme: {
          ...ConfirmModalDialogTheme,
          '--crm-ui-kit-base-modal-dialog-width': '777px',
        },
      });

      expect(getModal().closest('[data-crm-ui-kit-modal-overlay]')).toHaveStyle(
        { '--crm-ui-kit-base-modal-dialog-width': '777px' }
      );
    });

    it('should close itself with isDefaultOpen', async () => {
      render(
        <ConfirmModal
          isDefaultOpen
          title="Title"
          description="Text"
          acceptText="Delete"
          cancelText="Cancel"
          closeLabel="Close"
        />
      );

      await userEvent.keyboard('{Escape}');

      expect(screen.queryByText('Title')).not.toBeInTheDocument();
    });
  });
});
