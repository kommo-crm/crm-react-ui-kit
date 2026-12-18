import { useCallback, useLayoutEffect, useRef } from 'react';

import type {
  UseListFocusLeaveOptions,
  UseListFocusLeaveResult,
} from './useListFocusLeave.types';

const FOCUSABLE_SELECTOR =
  'a[href], button, input, select, textarea, [tabindex], [contenteditable]';

/**
 * Checks whether Tab can reach the element. A hidden input and an element
 * that is not rendered keep `tabIndex` 0, so they are checked apart.
 * Without `checkVisibility` in the environment the element counts as shown.
 */
const isTabbable = (element: HTMLElement) => {
  return (
    element.tabIndex >= 0 &&
    !element.matches(':disabled, input[type="hidden"]') &&
    (typeof element.checkVisibility !== 'function' || element.checkVisibility())
  );
};

/**
 * Checks whether the list box holds focusable content besides the options,
 * such as a field in the footer.
 */
const hasOwnFocusableContent = (box: HTMLElement, list: HTMLElement | null) => {
  return Array.from(box.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).some(
    (element) =>
      element !== list && !list?.contains(element) && isTabbable(element)
  );
};

/**
 * Reports the focus that leaves the list box for an element outside it,
 * when the box holds focusable content besides the options: a list
 * of options alone stays open when Tab leaves it. The focus on the list
 * content rendered through a portal stays in the list.
 */
export const useListFocusLeave = (
  options: UseListFocusLeaveOptions
): UseListFocusLeaveResult => {
  const { isOpened, boxRef, listRef, onFocusLeave } = options;

  const onFocusLeaveRef = useRef(onFocusLeave);

  onFocusLeaveRef.current = onFocusLeave;

  const timeoutIdRef = useRef<ReturnType<typeof setTimeout>>();

  /**
   * Flag, whether a mouse button is down. A tap gives the mouse events too,
   * after its pointer events.
   */
  const isPressedRef = useRef(false);

  /**
   * Flag, whether the press in progress has moved the focus out of the box.
   */
  const isLeftByPressRef = useRef(false);

  /**
   * React passes the focus of the content rendered through a portal
   * through the box after the blur: the list waits for it a task.
   */
  const scheduleFocusLeave = useCallback(() => {
    clearTimeout(timeoutIdRef.current);

    timeoutIdRef.current = setTimeout(() => {
      isLeftByPressRef.current = false;
      onFocusLeaveRef.current();
    });
  }, []);

  /**
   * A press moves the focus on `mousedown`, before its `click`. The list
   * waits for that click: on the Select button it toggles the list,
   * elsewhere it is a click outside that keeps the focus where it went.
   * A press without a click closes the list after `mouseup`. The cleanup
   * runs at the commit that closes the list, so a focus leave that is
   * still waiting does not report the closing a second time.
   */
  useLayoutEffect(() => {
    if (!isOpened) {
      return undefined;
    }

    const handleMouseDown = () => {
      isPressedRef.current = true;
      isLeftByPressRef.current = false;
    };

    const handleMouseUp = () => {
      isPressedRef.current = false;

      if (isLeftByPressRef.current) {
        scheduleFocusLeave();
      }
    };

    document.addEventListener('mousedown', handleMouseDown, true);
    document.addEventListener('mouseup', handleMouseUp, true);

    return () => {
      document.removeEventListener('mousedown', handleMouseDown, true);
      document.removeEventListener('mouseup', handleMouseUp, true);
      clearTimeout(timeoutIdRef.current);
      isPressedRef.current = false;
      isLeftByPressRef.current = false;
    };
  }, [isOpened, scheduleFocusLeave]);

  const onFocusCapture = useCallback(() => {
    clearTimeout(timeoutIdRef.current);
    isLeftByPressRef.current = false;
  }, []);

  const isLeftByPress = useCallback(() => {
    return isLeftByPressRef.current;
  }, []);

  const onBlurCapture = useCallback<UseListFocusLeaveResult['onBlurCapture']>(
    (event) => {
      const box = boxRef.current;
      const { relatedTarget } = event;

      if (
        !box ||
        !(relatedTarget instanceof Element) ||
        box.contains(relatedTarget) ||
        !hasOwnFocusableContent(box, listRef.current)
      ) {
        return;
      }

      if (isPressedRef.current) {
        isLeftByPressRef.current = true;

        return;
      }

      scheduleFocusLeave();
    },
    [boxRef, listRef, scheduleFocusLeave]
  );

  return { onFocusCapture, onBlurCapture, isLeftByPress };
};
