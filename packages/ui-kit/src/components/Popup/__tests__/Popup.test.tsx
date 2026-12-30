import React, { createRef, type ReactNode, useRef, useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import '@testing-library/jest-dom';

import { getLayers } from '@kommo-crm/page-layers/LayerStack';

import { Portal } from '@ui-kit/components/Portal';

import { Popup } from '../Popup';

jest.mock('../usePopupPosition', () => ({
  usePopupPosition: () => ({
    refs: { setFloating: null },
    strategy: 'fixed',
    x: 0,
    y: 0,
    actualSide: 'bottom',
  }),
}));

describe('Popup', () => {
  it('restores focus only for an accepted Escape request', () => {
    const onRequest = jest.fn();

    const Harness = ({
      isOpen,
      shouldClose = false,
    }: {
      isOpen: boolean;
      shouldClose?: boolean;
    }) => {
      const [trigger, setTrigger] = useState<HTMLButtonElement | null>(null);
      const [dismissed, setDismissed] = useState(false);

      return (
        <>
          <button ref={setTrigger}>Trigger</button>
          <Popup
            anchor={trigger}
            isOpen={isOpen && !dismissed}
            onRequestClose={(reason) => {
              onRequest(reason);

              if (shouldClose) {
                setDismissed(true);
              }
            }}
          >
            <button>Control</button>
          </Popup>
        </>
      );
    };

    const view = render(<Harness isOpen />);
    const trigger = view.getByText('Trigger');
    const control = view.getByText('Control');

    control.focus();
    fireEvent.keyDown(control, { key: 'Escape' });
    expect(onRequest).toHaveBeenCalledWith('escape');
    expect(document.activeElement).toBe(control);

    view.rerender(<Harness isOpen={false} />);
    expect(document.activeElement).not.toBe(trigger);

    view.rerender(<Harness isOpen shouldClose />);
    view.getByText('Control').focus();
    fireEvent.keyDown(view.getByText('Control'), { key: 'Escape' });
    expect(view.queryByText('Control')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('is a layer of the page only while it is open', () => {
    const anchor = document.body.appendChild(document.createElement('button'));
    const handleRequestClose = jest.fn();

    const renderPopup = (isOpen: boolean) => (
      <Popup
        anchor={anchor}
        isOpen={isOpen}
        onRequestClose={handleRequestClose}
        data-testid="panel"
      />
    );

    const { rerender } = render(renderPopup(true));

    expect(getLayers()).toEqual([screen.getByTestId('panel')]);

    rerender(renderPopup(false));

    expect(getLayers()).toEqual([]);

    anchor.remove();
  });

  it('leaves focus where the owner moves it on Escape', () => {
    const Harness = () => {
      const [trigger, setTrigger] = useState<HTMLButtonElement | null>(null);
      const [isOpen, setIsOpen] = useState(true);
      const next = useRef<HTMLButtonElement>(null);

      return (
        <>
          <button ref={setTrigger}>Trigger</button>
          <button ref={next}>Next</button>
          <Popup
            anchor={trigger}
            isOpen={isOpen}
            onRequestClose={() => {
              setIsOpen(false);
              next.current?.focus();
            }}
          >
            <button>Control</button>
          </Popup>
        </>
      );
    };

    const view = render(<Harness />);

    view.getByText('Control').focus();
    fireEvent.keyDown(view.getByText('Control'), { key: 'Escape' });
    expect(view.queryByText('Control')).toBeNull();
    expect(view.getByText('Next')).toHaveFocus();
  });

  it('should pass ref, className, handlers and rest props to the panel', () => {
    const ref = createRef<HTMLDivElement>();
    const handleKeyDown = jest.fn();
    const handleClickCapture = jest.fn();
    const handleRequestClose = jest.fn();
    const anchor = document.body.appendChild(document.createElement('button'));

    render(
      <Popup
        ref={ref}
        anchor={anchor}
        isOpen
        onRequestClose={handleRequestClose}
        className="custom"
        data-testid="panel"
        onKeyDown={handleKeyDown}
        onClickCapture={handleClickCapture}
      />
    );
    const panel = screen.getByTestId('panel');

    expect(Popup.displayName).toBe('Popup');
    expect(ref.current).toBe(panel);
    expect(panel).toHaveClass('custom');
    fireEvent.keyDown(panel, { key: 'a' });
    fireEvent.click(panel);
    expect(handleKeyDown).toHaveBeenCalledTimes(1);
    expect(handleClickCapture).toHaveBeenCalledTimes(1);
    anchor.remove();
  });

  describe('dismissal', () => {
    const Panel = ({
      onRequest,
      children,
    }: {
      onRequest: (reason: string) => void;
      children?: ReactNode;
    }) => {
      const [trigger, setTrigger] = useState<HTMLButtonElement | null>(null);
      const [isOpen, setIsOpen] = useState(false);

      return (
        <>
          <button ref={setTrigger} onClick={() => setIsOpen(!isOpen)}>
            Trigger
          </button>
          <Popup
            anchor={trigger}
            isOpen={isOpen}
            onRequestClose={(reason) => {
              onRequest(reason);
              setIsOpen(false);
            }}
          >
            <button>Control</button>
            {children}
          </Popup>
          <button>Outside</button>
        </>
      );
    };

    const open = async (children?: ReactNode) => {
      const user = userEvent.setup();
      const onRequest = jest.fn();
      const view = render(<Panel onRequest={onRequest}>{children}</Panel>);

      await user.click(view.getByText('Trigger'));
      expect(view.getByText('Control')).toBeVisible();

      return { user, onRequest, view };
    };

    it('closes on a click outside and leaves focus with the clicked control', async () => {
      const { user, onRequest, view } = await open();

      await user.click(view.getByText('Control'));
      expect(onRequest).not.toHaveBeenCalled();
      await user.click(view.getByText('Outside'));
      expect(onRequest.mock.calls).toEqual([['outside']]);
      expect(view.queryByText('Control')).toBeNull();
      expect(view.getByText('Outside')).toHaveFocus();
    });

    it('leaves a click on the trigger to the trigger', async () => {
      const { user, onRequest, view } = await open();

      await user.click(view.getByText('Trigger'));
      expect(onRequest).not.toHaveBeenCalled();
      expect(view.queryByText('Control')).toBeNull();
      await user.click(view.getByText('Trigger'));
      await user.click(view.getByText('Outside'));
      expect(onRequest.mock.calls).toEqual([['outside']]);
    });

    it('stays open on a click in a portal of the content', async () => {
      const { user, onRequest, view } = await open(
        <Portal>
          <button>Portalled</button>
        </Portal>
      );

      await user.click(view.getByText('Portalled'));
      expect(onRequest).not.toHaveBeenCalled();
      await user.click(view.getByText('Outside'));
      expect(onRequest.mock.calls).toEqual([['outside']]);
    });

    it('stays open when a press starts inside and ends outside', async () => {
      const { user, onRequest, view } = await open();

      await user.pointer([
        { keys: '[MouseLeft>]', target: view.getByText('Control') },
        { target: view.getByText('Outside') },
        { keys: '[/MouseLeft]', target: view.getByText('Outside') },
      ]);
      expect(onRequest).not.toHaveBeenCalled();
      expect(view.getByText('Control')).toBeVisible();
      await user.click(view.getByText('Outside'));
      expect(onRequest.mock.calls).toEqual([['outside']]);
    });

    it('ignores Escape from an input method', async () => {
      const { onRequest, view } = await open();

      fireEvent.keyDown(view.getByText('Control'), {
        key: 'Escape',
        isComposing: true,
      });
      fireEvent.keyDown(view.getByText('Control'), {
        key: 'Escape',
        keyCode: 229,
      });
      expect(onRequest).not.toHaveBeenCalled();
      fireEvent.keyDown(view.getByText('Control'), { key: 'Escape' });
      expect(onRequest.mock.calls).toEqual([['escape']]);
    });

    it('leaves Escape to a control of the panel that uses it', async () => {
      const { user, onRequest, view } = await open(
        <input
          aria-label="Search"
          onKeyDown={(event) => event.preventDefault()}
        />
      );

      await user.click(view.getByLabelText('Search'));
      await user.keyboard('{Escape}');
      expect(onRequest).not.toHaveBeenCalled();
      await user.click(view.getByText('Control'));
      await user.keyboard('{Escape}');
      expect(onRequest.mock.calls).toEqual([['escape']]);
    });

    it('closes on Escape after a click on plain text of the panel', async () => {
      const { user, onRequest, view } = await open(<p>Hint</p>);

      await user.click(view.getByText('Hint'));
      await user.keyboard('{Escape}');
      expect(onRequest.mock.calls).toEqual([['escape']]);
      expect(view.getByText('Trigger')).toHaveFocus();
    });

    it('closes a nested panel before its parent', async () => {
      const onChildRequest = jest.fn();

      const Child = () => {
        const [trigger, setTrigger] = useState<HTMLButtonElement | null>(null);
        const [isOpen, setIsOpen] = useState(false);

        return (
          <>
            <button ref={setTrigger} onClick={() => setIsOpen(true)}>
              Child trigger
            </button>
            <Popup
              anchor={trigger}
              isOpen={isOpen}
              onRequestClose={(reason) => {
                onChildRequest(reason);
                setIsOpen(false);
              }}
            >
              <button>Child control</button>
            </Popup>
          </>
        );
      };

      const { user, onRequest, view } = await open(<Child />);

      await user.click(view.getByText('Child trigger'));
      await user.click(view.getByText('Child control'));
      expect(onChildRequest).not.toHaveBeenCalled();

      /**
       * A render of the parent must not lift it above the nested panel.
       */
      view.rerender(
        <Panel onRequest={onRequest}>
          <Child />
        </Panel>
      );
      await user.click(view.getByText('Control'));
      expect(onChildRequest.mock.calls).toEqual([['outside']]);

      await user.click(view.getByText('Child trigger'));
      await user.click(view.getByText('Child control'));
      await user.keyboard('{Escape}');
      expect(onChildRequest.mock.calls).toEqual([['outside'], ['escape']]);
      expect(view.getByText('Child trigger')).toHaveFocus();

      await user.click(view.getByText('Child trigger'));
      await user.click(view.getByText('Outside'));
      expect(onChildRequest).toHaveBeenCalledTimes(3);
      expect(onRequest).not.toHaveBeenCalled();
      await user.click(view.getByText('Outside'));
      expect(onRequest.mock.calls).toEqual([['outside']]);
    });
  });

  describe('layer', () => {
    /**
     * The trigger lies in a window with `z-index` and in a header inside of it.
     */
    const Page = (props: { windowZIndex?: number; ownZIndex?: number }) => {
      const { windowZIndex, ownZIndex = 1000 } = props;

      const [trigger, setTrigger] = useState<HTMLButtonElement | null>(null);

      return (
        <div style={{ position: 'fixed', zIndex: windowZIndex }}>
          <header style={{ position: 'relative', zIndex: 9000 }}>
            <button ref={setTrigger}>Trigger</button>
          </header>

          <Popup
            anchor={trigger}
            isOpen
            onRequestClose={() => undefined}
            style={{ zIndex: ownZIndex }}
          >
            Panel
          </Popup>
        </div>
      );
    };

    it('rises to the layer of the window with the trigger', () => {
      render(<Page windowZIndex={5000} />);

      expect(screen.getByText('Panel')).toHaveStyle({ zIndex: 5000 });
    });

    it('keeps its own layer when it is higher', () => {
      render(<Page windowZIndex={5000} ownZIndex={6000} />);

      expect(screen.getByText('Panel')).toHaveStyle({ zIndex: 6000 });
    });
  });
});
