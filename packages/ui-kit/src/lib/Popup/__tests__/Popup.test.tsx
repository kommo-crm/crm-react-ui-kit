import React, { useState } from 'react';
import { fireEvent, render } from '@testing-library/react';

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

  it('keeps a nested panel above its parent when the parent trigger changes', () => {
    const onParentClose = jest.fn();
    const onChildClose = jest.fn();
    const onChildAction = jest.fn();

    const Harness = ({ hasReplacement }: { hasReplacement: boolean }) => {
      const [first, setFirst] = useState<HTMLButtonElement | null>(null);
      const [second, setSecond] = useState<HTMLButtonElement | null>(null);
      const [child, setChild] = useState<HTMLButtonElement | null>(null);

      return (
        <>
          <button ref={setFirst}>First</button>
          <button
            ref={setSecond}
            onClick={(event) => {
              if (!event.defaultPrevented) {
                onParentClose();
              }
            }}
          >
            Second
          </button>
          <Popup
            isOpen
            anchor={hasReplacement ? second : first}
            onRequestClose={onParentClose}
          >
            <button ref={setChild}>Child trigger</button>
            <Popup isOpen anchor={child} onRequestClose={onChildClose}>
              <button onClick={onChildAction}>Child action</button>
            </Popup>
          </Popup>
        </>
      );
    };

    const view = render(<Harness hasReplacement={false} />);

    view.rerender(<Harness hasReplacement />);
    fireEvent.click(view.getByText('Child action'));
    expect(onChildAction).toHaveBeenCalledTimes(1);
    expect(onChildClose).not.toHaveBeenCalled();

    fireEvent.click(view.getByText('Second'));
    fireEvent.keyDown(view.getByText('Child action'), { key: 'Escape' });
    expect(onChildClose.mock.calls).toEqual([['outside'], ['escape']]);
    expect(onParentClose).not.toHaveBeenCalled();
  });
});
