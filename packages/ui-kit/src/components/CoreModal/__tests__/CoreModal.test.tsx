import React, {
  cloneElement,
  type ReactElement,
  type ReactNode,
  useState,
} from 'react';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import '@testing-library/jest-dom';

import { emitPageChange } from '@kommo-crm/page-layers/PageChange';

import { createAnimation } from '@ui-kit/tests/unit/createAnimation';
import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';

import { noop } from '@ui-kit/utils';

import {
  CoreModal,
  type ControlledCoreModalRootProps,
  type CoreModalDialogProps,
  type ModalChangeReason,
  type UncontrolledCoreModalRootProps,
} from '..';

const OVERLAY_TEST_ID = 'overlay';

interface ExampleProps extends Partial<ControlledCoreModalRootProps> {
  dialogProps?: CoreModalDialogProps;
}

const renderPortal = (
  dialogProps?: CoreModalDialogProps,
  children?: ReactNode
) => (
  <CoreModal.Portal>
    <CoreModal.Overlay data-testid={OVERLAY_TEST_ID}>
      <CoreModal.Dialog {...dialogProps}>
        <CoreModal.Title>Title</CoreModal.Title>
        <CoreModal.Description>Description</CoreModal.Description>
        <CoreModal.Close>Close</CoreModal.Close>
        {children}
      </CoreModal.Dialog>
    </CoreModal.Overlay>
  </CoreModal.Portal>
);

const Example = (props: ExampleProps) => {
  const {
    isOpen = true,
    onOpenChange = noop,
    isCloseOnPageChangeEnabled,
    dialogProps,
    children,
  } = props;

  return (
    <CoreModal.Root
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      isCloseOnPageChangeEnabled={isCloseOnPageChangeEnabled}
    >
      {renderPortal(dialogProps, children)}
    </CoreModal.Root>
  );
};

/**
 * A page that opens and closes the modal on its own.
 */
const Page = ({ isOpen: isInitiallyOpen = false, ...props }: ExampleProps) => {
  const [isOpen, setIsOpen] = useState(isInitiallyOpen);

  const handleOpenChange = (nextIsOpen: boolean) => setIsOpen(nextIsOpen);

  return (
    <>
      <button onClick={() => setIsOpen(true)}>Open</button>
      <Example {...props} isOpen={isOpen} onOpenChange={handleOpenChange} />
    </>
  );
};

/**
 * A closed scope returns the focus on the next tick.
 */
const waitForTimers = () => act(() => new Promise((r) => setTimeout(r)));

const renderAndWait = async (element: ReactElement) => {
  const result = render(element);

  await waitForTimers();

  return { ...result, user: userEvent.setup() };
};

const changePage = () => act(() => emitPageChange());

const getButton = (name: string) => screen.getByRole('button', { name });
const queryDialog = () => screen.queryByRole('dialog');
const getDialog = () => screen.getByRole('dialog');
const getOverlay = () => screen.getByTestId(OVERLAY_TEST_ID);

const Wrapper = ({ children }: { children: ReactNode }) => (
  <CoreModal.Root isOpen onOpenChange={() => undefined}>
    {children}
  </CoreModal.Root>
);

/**
 * These parts have no styles, while the contract expects a class of the
 * component next to the custom one.
 */
const StyledWrapper = ({ children }: { children: ReactNode }) => {
  const part = children as ReactElement<{ className: string }>;

  return (
    <Wrapper>
      {cloneElement(part, { className: `own ${part.props.className}` })}
    </Wrapper>
  );
};

describe('CoreModal', () => {
  /**
   * An unmounted scope returns the focus on the next tick. Without the wait it
   * would do that in the next test.
   */
  afterEach(async () => {
    cleanup();
    await waitForTimers();
  });

  itFollowsComponentContract({
    component: CoreModal.Overlay,
    displayName: 'CoreModal.Overlay',
    props: {},
    wrapper: StyledWrapper,
  });

  itFollowsComponentContract({
    component: CoreModal.Dialog,
    displayName: 'CoreModal.Dialog',
    props: {},
    wrapper: StyledWrapper,
  });

  itFollowsComponentContract({
    component: CoreModal.Close,
    displayName: 'CoreModal.Close',
    props: { asChild: true, children: <button className="button" /> },
    wrapper: Wrapper,
  });

  itFollowsComponentContract({
    component: CoreModal.Title,
    displayName: 'CoreModal.Title',
    props: {},
    wrapper: StyledWrapper,
  });

  itFollowsComponentContract({
    component: CoreModal.Description,
    displayName: 'CoreModal.Description',
    props: {},
    wrapper: StyledWrapper,
  });

  it('should only ask for the change and wait for isOpen', async () => {
    const onOpenChange = jest.fn();
    const { user, rerender } = await renderAndWait(
      <Example onOpenChange={onOpenChange} />
    );

    await user.click(getButton('Close'));

    expect(onOpenChange.mock.calls).toEqual([[false, { reason: 'close' }]]);
    expect(getDialog()).toBeInTheDocument();

    rerender(<Example isOpen={false} onOpenChange={onOpenChange} />);

    expect(queryDialog()).not.toBeInTheDocument();
  });

  it('should mount into document.body', async () => {
    const { container } = await renderAndWait(<Example />);

    expect(getOverlay().parentElement).toBe(document.body);
    expect(container).not.toContainElement(getDialog());
  });

  it('should mark the overlay for the code of the page', async () => {
    await renderAndWait(<Example />);

    expect(getOverlay()).toHaveAttribute('data-crm-ui-kit-modal-overlay');
  });

  describe('closing', () => {
    it('should ask to close on Escape', async () => {
      const onOpenChange = jest.fn();
      const { user } = await renderAndWait(
        <Example onOpenChange={onOpenChange} />
      );

      await user.keyboard('{Escape}');

      expect(onOpenChange.mock.calls).toEqual([[false, { reason: 'escape' }]]);
    });

    it('should ask to close on an overlay click', async () => {
      const onOpenChange = jest.fn();
      const { user } = await renderAndWait(
        <Example onOpenChange={onOpenChange} />
      );

      await user.click(getDialog());

      expect(onOpenChange).not.toHaveBeenCalled();

      await user.click(getOverlay());

      expect(onOpenChange.mock.calls).toEqual([
        [false, { reason: 'overlay-click' }],
      ]);
    });

    it('should stay open on a click next to the overlay', async () => {
      const onOpenChange = jest.fn();
      const { user } = await renderAndWait(
        <Example onOpenChange={onOpenChange} />
      );

      await user.click(document.body);

      expect(onOpenChange).not.toHaveBeenCalled();

      await user.click(getOverlay());

      expect(onOpenChange).toHaveBeenCalledTimes(1);
    });

    it('should close only by the button without isDismissEnabled', async () => {
      const onOpenChange = jest.fn();
      const { user } = await renderAndWait(
        <Example
          onOpenChange={onOpenChange}
          dialogProps={{ isDismissEnabled: false }}
        />
      );

      await user.keyboard('{Escape}');
      await user.click(getOverlay());

      expect(onOpenChange).not.toHaveBeenCalled();

      await user.click(getButton('Close'));

      expect(onOpenChange).toHaveBeenCalledTimes(1);
    });
  });

  describe('change of the page', () => {
    it('should ask to close every open window', async () => {
      const onOpenChange = jest.fn();
      const onNestedOpenChange = jest.fn();

      await renderAndWait(
        <Example onOpenChange={onOpenChange}>
          <Example onOpenChange={onNestedOpenChange} />
        </Example>
      );

      changePage();

      const request = [false, { reason: 'page-change' }];

      expect(onOpenChange.mock.calls).toEqual([request]);
      expect(onNestedOpenChange.mock.calls).toEqual([request]);
    });

    it('should not touch a closed window', async () => {
      const onOpenChange = jest.fn();
      const props = { onOpenChange };

      const { rerender } = await renderAndWait(
        <Example {...props} isOpen={false} />
      );

      changePage();

      expect(onOpenChange).not.toHaveBeenCalled();

      rerender(<Example {...props} />);
      changePage();

      expect(onOpenChange).toHaveBeenCalledTimes(1);

      rerender(<Example {...props} isOpen={false} />);
      changePage();

      expect(onOpenChange).toHaveBeenCalledTimes(1);
    });

    it('should leave the window without isCloseOnPageChangeEnabled', async () => {
      const onOpenChange = jest.fn();

      const { rerender } = await renderAndWait(
        <Example
          onOpenChange={onOpenChange}
          isCloseOnPageChangeEnabled={false}
        />
      );

      changePage();

      expect(onOpenChange).not.toHaveBeenCalled();

      rerender(<Example onOpenChange={onOpenChange} />);
      changePage();

      expect(onOpenChange).toHaveBeenCalledTimes(1);
    });

    it('should close an uncontrolled window', async () => {
      await renderAndWait(
        <CoreModal.Root isDefaultOpen>{renderPortal()}</CoreModal.Root>
      );

      expect(getDialog()).toBeInTheDocument();

      changePage();

      expect(queryDialog()).not.toBeInTheDocument();
    });
  });

  describe('uncontrolled', () => {
    const renderUncontrolled = async (
      props: Omit<UncontrolledCoreModalRootProps, 'children'>
    ) => {
      return renderAndWait(
        <CoreModal.Root {...props}>{renderPortal()}</CoreModal.Root>
      );
    };

    it.each<[ModalChangeReason, (user: UserEvent) => Promise<void>]>([
      ['escape', (user) => user.keyboard('{Escape}')],
      ['overlay-click', (user) => user.click(getOverlay())],
      ['close', (user) => user.click(getButton('Close'))],
    ])('should close itself and report "%s"', async (reason, close) => {
      const onOpenChange = jest.fn();
      const { user } = await renderUncontrolled({
        isDefaultOpen: true,
        onOpenChange,
      });

      expect(getDialog()).toHaveFocus();
      expect(onOpenChange).not.toHaveBeenCalled();

      await close(user);

      expect(queryDialog()).not.toBeInTheDocument();
      expect(onOpenChange.mock.calls).toEqual([[false, { reason }]]);
    });

    it('should close without onOpenChange', async () => {
      const { user } = await renderUncontrolled({ isDefaultOpen: true });

      await user.keyboard('{Escape}');

      expect(queryDialog()).not.toBeInTheDocument();
    });

    it('should ignore a later isDefaultOpen and open again with a new key', async () => {
      const renderRoot = (key: string, isDefaultOpen: boolean) => (
        <CoreModal.Root key={key} isDefaultOpen={isDefaultOpen}>
          {renderPortal()}
        </CoreModal.Root>
      );

      const { rerender } = await renderAndWait(renderRoot('first', false));

      rerender(renderRoot('first', true));
      expect(queryDialog()).not.toBeInTheDocument();

      rerender(renderRoot('second', true));
      expect(getDialog()).toBeInTheDocument();
    });
  });

  it('should stay in the mode it was mounted in', async () => {
    const { user, rerender } = await renderAndWait(
      <CoreModal.Root key="uncontrolled" isDefaultOpen>
        {renderPortal()}
      </CoreModal.Root>
    );

    rerender(
      <CoreModal.Root
        key="uncontrolled"
        isOpen={false}
        onOpenChange={() => undefined}
      >
        {renderPortal()}
      </CoreModal.Root>
    );
    expect(getDialog()).toBeInTheDocument();

    rerender(
      <CoreModal.Root key="controlled" isOpen onOpenChange={() => undefined}>
        {renderPortal()}
      </CoreModal.Root>
    );
    await user.keyboard('{Escape}');
    expect(getDialog()).toBeInTheDocument();

    rerender(
      <CoreModal.Root key="controlled" isDefaultOpen>
        {renderPortal()}
      </CoreModal.Root>
    );
    expect(queryDialog()).not.toBeInTheDocument();
  });

  describe('handlers of the consumer', () => {
    const renderClose = (onClick: React.MouseEventHandler) => {
      const onOpenChange = jest.fn();

      render(
        <CoreModal.Root isOpen onOpenChange={onOpenChange}>
          <CoreModal.Close onClick={onClick}>Close</CoreModal.Close>
        </CoreModal.Root>
      );

      return { onOpenChange, user: userEvent.setup() };
    };

    it('should run onClick before onOpenChange', async () => {
      const onClick = jest.fn();
      const { onOpenChange, user } = renderClose(onClick);

      await user.click(getButton('Close'));

      expect(onClick).toHaveBeenCalledTimes(1);
      expect(onOpenChange).toHaveBeenCalledTimes(1);
      expect(onClick.mock.invocationCallOrder[0]).toBeLessThan(
        onOpenChange.mock.invocationCallOrder[0]
      );
    });

    it('should not close when onClick prevents the default', async () => {
      const onClick = jest.fn().mockImplementationOnce((event) => {
        event.preventDefault();
      });

      const { onOpenChange, user } = renderClose(onClick);

      await user.click(getButton('Close'));

      expect(onOpenChange).not.toHaveBeenCalled();

      await user.click(getButton('Close'));

      expect(onOpenChange).toHaveBeenCalledTimes(1);
    });

    it('should call the capture handlers of the dialog', async () => {
      const onPointerDownCapture = jest.fn();
      const onFocusCapture = jest.fn();

      const { user } = await renderAndWait(
        <Example dialogProps={{ onPointerDownCapture, onFocusCapture }} />
      );

      await user.click(getButton('Close'));

      expect(onPointerDownCapture).toHaveBeenCalled();
      expect(onFocusCapture).toHaveBeenCalled();
    });
  });

  it('should take the focus and return it to the opener', async () => {
    const { user } = await renderAndWait(<Page />);

    await user.click(getButton('Open'));

    expect(getDialog()).toHaveFocus();

    await user.keyboard('{Escape}');

    await waitFor(() => expect(getButton('Open')).toHaveFocus());
  });

  describe('accessibility', () => {
    it('should name and describe the dialog by its parts', async () => {
      await renderAndWait(<Example />);

      const dialog = getDialog();

      expect(dialog).toHaveAccessibleName('Title');
      expect(dialog).toHaveAccessibleDescription('Description');
      expect(dialog).toHaveAttribute('aria-modal', 'true');
    });

    it('should not point to missing parts', async () => {
      await renderAndWait(
        <Wrapper>
          <CoreModal.Dialog aria-label="Label" />
        </Wrapper>
      );

      expect(getDialog()).not.toHaveAttribute('aria-labelledby');
      expect(getDialog()).not.toHaveAttribute('aria-describedby');
      expect(getDialog()).toHaveAccessibleName('Label');
    });

    it('should use the custom ids', async () => {
      await renderAndWait(
        <Wrapper>
          <CoreModal.Dialog id="dialog">
            <CoreModal.Title id="title">Title</CoreModal.Title>
          </CoreModal.Dialog>
        </Wrapper>
      );

      expect(getDialog()).toHaveAttribute('id', 'dialog');
      expect(getDialog()).toHaveAttribute('aria-labelledby', 'title');
    });
  });

  describe('exit animation', () => {
    const mockExitAnimation = (node: HTMLElement, endTime = 300) => {
      const animation = createAnimation(endTime);

      const send = (type: string) => {
        return act(async () => {
          animation.dispatchEvent(new Event(type));
        });
      };

      node.getAnimations = () => [animation];

      return {
        animation,
        finish: () => send('finish'),
        cancel: () => send('cancel'),
      };
    };

    it('should stay mounted until the animation ends', async () => {
      const { user } = await renderAndWait(<Page isOpen />);

      const { finish } = mockExitAnimation(getOverlay());

      await user.click(getButton('Close'));

      expect(getOverlay()).toHaveAttribute('data-state', 'closed');
      expect(getOverlay()).toHaveAttribute('inert');
      expect(getOverlay()).toHaveStyle({ pointerEvents: 'none' });

      await finish();

      expect(screen.queryByTestId(OVERLAY_TEST_ID)).not.toBeInTheDocument();
    });

    it('should stay open when it is reopened during the animation', async () => {
      const { user } = await renderAndWait(<Page />);

      await user.click(getButton('Open'));

      const { finish } = mockExitAnimation(getOverlay());

      await user.click(getButton('Close'));
      await waitFor(() => expect(getButton('Open')).toHaveFocus());
      expect(getOverlay()).toHaveAttribute('data-state', 'closed');

      await user.click(getButton('Open'));
      await finish();

      expect(getDialog()).toHaveFocus();
      expect(getDialog()).toHaveAttribute('data-state', 'open');
      expect(getOverlay()).not.toHaveAttribute('inert');

      mockExitAnimation(getOverlay());
      await user.click(getButton('Close'));

      expect(getOverlay()).toHaveAttribute('data-state', 'closed');
    });

    it('should not stay mounted when the animation is cancelled', async () => {
      const { user } = await renderAndWait(<Page isOpen />);

      const { cancel } = mockExitAnimation(getOverlay());

      await user.click(getButton('Close'));
      expect(getOverlay()).toHaveAttribute('data-state', 'closed');

      await cancel();

      expect(screen.queryByTestId(OVERLAY_TEST_ID)).not.toBeInTheDocument();
    });

    it('should not wait for an endless animation', async () => {
      const { user } = await renderAndWait(<Page isOpen />);

      mockExitAnimation(getOverlay(), Infinity);
      await user.click(getButton('Close'));

      expect(screen.queryByTestId(OVERLAY_TEST_ID)).not.toBeInTheDocument();
    });

    it('should not wait for an animation that is already over', async () => {
      const { user } = await renderAndWait(<Page isOpen />);

      const { animation } = mockExitAnimation(getOverlay());

      Object.assign(animation, { playState: 'finished' });
      await user.click(getButton('Close'));

      expect(screen.queryByTestId(OVERLAY_TEST_ID)).not.toBeInTheDocument();
    });
  });

  describe('several windows', () => {
    const NestedExample = ({ isUpperOpen = true }) => (
      <Example>
        <CoreModal.Root isOpen={isUpperOpen} onOpenChange={() => undefined}>
          <CoreModal.Portal>
            <CoreModal.Overlay>
              <CoreModal.Dialog aria-label="Upper" />
            </CoreModal.Overlay>
          </CoreModal.Portal>
        </CoreModal.Root>
      </Example>
    );

    it('should put the nested window on top when both open at once', async () => {
      const { rerender } = await renderAndWait(<NestedExample />);

      const upper = screen.getByRole('dialog', { name: 'Upper' });

      expect(upper).toHaveAttribute('aria-modal', 'true');
      expect(upper).toHaveFocus();

      rerender(<NestedExample isUpperOpen={false} />);

      expect(upper).not.toBeInTheDocument();
      expect(getDialog()).toHaveAttribute('aria-modal', 'true');
    });

    it('should leave aria-modal only on the top window', async () => {
      await renderAndWait(<NestedExample />);

      expect(
        document.querySelectorAll('[role="dialog"][aria-modal]')
      ).toHaveLength(1);
    });
  });

  it('should explain that a part is used outside of the root', () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation();

    expect(() => render(<CoreModal.Close />)).toThrow('CoreModal.Close');

    consoleError.mockRestore();
  });
});
