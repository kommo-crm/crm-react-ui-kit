import React, { type ReactNode, StrictMode, useRef, useState } from 'react';
import { act, render, screen } from '@testing-library/react';

import { getLayers } from '../../../LayerStack';
import { waitForSiblings } from '../../../Siblings';

import { useDismissableLayer } from '../../useDismissableLayer';

import { useSiblingClose } from '..';
import { type SiblingCloseResult } from '../useSiblingClose.types';

interface PopupProps {
  isOpen?: boolean;
  onSiblingOpen?: () => void;
  resultRef?: { current: SiblingCloseResult | null };
}

const Popup = (props: PopupProps) => {
  const { isOpen = true, onSiblingOpen = jest.fn(), resultRef } = props;

  const openerRef = useRef<HTMLButtonElement>(null);

  const result = useSiblingClose({ isOpen, openerRef, onSiblingOpen });

  if (resultRef) {
    resultRef.current = result;
  }

  return <button ref={openerRef}>opener</button>;
};

const Dialog = ({ children }: { children: ReactNode }) => {
  const [node, setNode] = useState<HTMLElement | null>(null);

  useDismissableLayer(node, { onDismiss: jest.fn() });

  return (
    <div ref={setNode} role="dialog">
      {children}
    </div>
  );
};

describe('useSiblingClose', () => {
  it('should tell the opened component about a sibling', () => {
    const onSiblingOpen = jest.fn();

    const renderPage = (isSecondOpen: boolean) => (
      <>
        <Popup onSiblingOpen={onSiblingOpen} />
        <Popup isOpen={isSecondOpen} />
      </>
    );

    const { rerender } = render(renderPage(false));

    expect(onSiblingOpen).not.toHaveBeenCalled();

    rerender(renderPage(true));

    expect(onSiblingOpen).toHaveBeenCalledTimes(1);
    expect(getLayers()).toEqual([]);
  });

  it('should not tell a closed component', () => {
    const onSiblingOpen = jest.fn();

    const renderPage = (isFirstOpen: boolean, isSecondOpen: boolean) => (
      <>
        <Popup isOpen={isFirstOpen} onSiblingOpen={onSiblingOpen} />
        <Popup isOpen={isSecondOpen} />
      </>
    );

    const { rerender } = render(renderPage(true, false));

    rerender(renderPage(false, false));
    rerender(renderPage(false, true));

    expect(onSiblingOpen).not.toHaveBeenCalled();

    rerender(renderPage(true, false));
    rerender(renderPage(true, true));

    expect(onSiblingOpen).toHaveBeenCalledTimes(1);
  });

  it('should call the callback of the last render', () => {
    const onOldSiblingOpen = jest.fn();
    const onSiblingOpen = jest.fn();

    const { rerender } = render(<Popup onSiblingOpen={onOldSiblingOpen} />);

    rerender(<Popup onSiblingOpen={onSiblingOpen} />);
    render(<Popup />);

    expect(onOldSiblingOpen).not.toHaveBeenCalled();
    expect(onSiblingOpen).toHaveBeenCalledTimes(1);
  });

  it('should find the place by the opener', () => {
    const onSiblingOpen = jest.fn();

    const renderPage = (isInnerOpen: boolean) => (
      <>
        <Popup onSiblingOpen={onSiblingOpen} />
        <Dialog>
          <Popup isOpen={isInnerOpen} />
        </Dialog>
      </>
    );

    const { rerender } = render(renderPage(false));

    expect(getLayers()).toEqual([screen.getByRole('dialog')]);

    rerender(renderPage(true));

    expect(onSiblingOpen).not.toHaveBeenCalled();

    render(<Popup />);

    expect(onSiblingOpen).toHaveBeenCalledTimes(1);
  });

  it('should hold the place until the component closes', () => {
    const resultRef: PopupProps['resultRef'] = { current: null };
    const onReady = jest.fn();

    const { rerender } = render(<Popup resultRef={resultRef} />);

    act(() => resultRef.current?.setHeld(true));

    const cancelWait = waitForSiblings(null, onReady);

    expect(onReady).not.toHaveBeenCalled();

    rerender(<Popup isOpen={false} resultRef={resultRef} />);

    expect(onReady).toHaveBeenCalledTimes(1);

    /**
     * A closed component has no place to hold.
     */
    resultRef.current?.setHeld(true);
    onReady.mockClear();
    waitForSiblings(null, onReady);

    expect(onReady).toHaveBeenCalledTimes(1);

    cancelWait();
  });

  it('should leave nothing after the unmount in StrictMode', () => {
    const onSiblingOpen = jest.fn();

    const { unmount } = render(<Popup onSiblingOpen={onSiblingOpen} />, {
      wrapper: StrictMode,
    });

    render(<Popup />);

    expect(onSiblingOpen).toHaveBeenCalledTimes(1);

    unmount();
    render(<Popup />);

    expect(onSiblingOpen).toHaveBeenCalledTimes(1);
  });
});
