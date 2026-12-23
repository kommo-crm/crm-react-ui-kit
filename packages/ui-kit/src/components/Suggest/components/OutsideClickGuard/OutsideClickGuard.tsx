import React, { type RefObject, useEffect, useRef, useState } from 'react';
import { useOnOutsideClick } from '@kommo-crm/react-hooks';

interface GuardProps {
  /**
   * Native input of the field.
   */
  inputRef: RefObject<HTMLInputElement>;
}

interface OutsideClickGuardProps extends GuardProps {
  /**
   * Flag, the list is on the page.
   */
  isShown: boolean;
}

/**
 * Events that end a press. A press that becomes a drag gives no `mouseup`.
 */
const PRESS_ENDS = ['mouseup', 'dragend', 'pointercancel'];

const ignoreClick = () => undefined;

const Guard = ({ inputRef }: GuardProps) => {
  /**
   * A guard that lives for less than a timer stays in the stack for good, and
   * the stack skips only an empty ref: with `inputRef` it would take every
   * next click outside. In a layout effect `inputRef` can still be empty:
   * `Input` sets its ref again on each render.
   */
  const ref = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    ref.current = inputRef.current;

    return () => {
      ref.current = null;
    };
  }, [inputRef]);

  useOnOutsideClick({ ref, handler: ignoreClick });

  return null;
};

/**
 * Holds a place in the stack of outside clicks until the press that closes
 * the list ends. The field loses the focus on `mousedown` and the list is
 * gone before `click`: without the guard the click would close a panel around
 * the field too.
 */
export const OutsideClickGuard = (props: OutsideClickGuardProps) => {
  const { isShown, inputRef } = props;

  const [isPressed, setIsPressed] = useState(false);
  const isActive = isShown || isPressed;

  useEffect(() => {
    const doc = inputRef.current?.ownerDocument;

    if (!isActive || !doc) {
      return undefined;
    }

    let timer: number | undefined;

    const handlePress = () => setIsPressed(true);

    /**
     * `click` comes right after `mouseup`.
     */
    const handlePressEnd = () => {
      timer = window.setTimeout(() => setIsPressed(false));
    };

    doc.addEventListener('mousedown', handlePress, true);
    PRESS_ENDS.forEach((name) =>
      doc.addEventListener(name, handlePressEnd, true)
    );

    return () => {
      window.clearTimeout(timer);
      doc.removeEventListener('mousedown', handlePress, true);
      PRESS_ENDS.forEach((name) =>
        doc.removeEventListener(name, handlePressEnd, true)
      );
    };
  }, [isActive, inputRef]);

  return isActive ? <Guard inputRef={inputRef} /> : null;
};
