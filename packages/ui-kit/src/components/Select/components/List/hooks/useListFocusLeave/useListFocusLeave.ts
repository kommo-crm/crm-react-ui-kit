import { useCallback, useLayoutEffect, useRef } from 'react';

import type {
  UseListFocusLeaveOptions,
  UseListFocusLeaveResult,
} from './useListFocusLeave.types';

const FOCUSABLE_SELECTOR =
  'a[href], button, input, select, textarea, iframe, summary, [tabindex], [contenteditable]';

/**
 * An editing host is tabbable by default even though its tabIndex is -1.
 * Conversely, a hidden or inert field keeps its tabIndex but Tab skips it.
 */
const isTabbable = (element: HTMLElement) => {
  const isEditingHost =
    element.isContentEditable &&
    !element.parentElement?.isContentEditable &&
    !element.hasAttribute('tabindex');

  return (
    (element.tabIndex >= 0 || isEditingHost) &&
    !element.matches(':disabled, input[type="hidden"]') &&
    !element.closest('[inert]') &&
    (typeof element.checkVisibility !== 'function' ||
      element.checkVisibility({ checkVisibilityCSS: true }))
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
   * Element of the list content that got the focus last.
   */
  const focusedElementRef = useRef<Element | null>(null);

  /**
   * Element of the box that the press in progress started on: the focusable
   * element under the pointer or the box itself; null – the press started
   * outside the box.
   */
  const pressedElementRef = useRef<HTMLElement | null>(null);

  const restoreTimeoutIdRef = useRef<ReturnType<typeof setTimeout>>();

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
   * A press without a click closes the list when it ends: on `mouseup`,
   * or on `dragend` and `contextmenu`, after which `mouseup` may not come.
   * The cleanup runs at the commit that closes the list, so a focus leave
   * that is still waiting does not report the closing a second time.
   */
  useLayoutEffect(() => {
    if (!isOpened) {
      return undefined;
    }

    const handleMouseDown = () => {
      isPressedRef.current = true;
      isLeftByPressRef.current = false;
      pressedElementRef.current = null;
    };

    /**
     * Safari does not focus a button, a checkbox or a link on a click,
     * and a disabled button does not take the focus: a press in the box
     * may leave it on the body, where the keys of the list do not reach.
     * The pressed element takes it back, else the element that held it.
     */
    const restoreFocus = (pressed: HTMLElement) => {
      [pressed, focusedElementRef.current].some((element) => {
        if (element instanceof HTMLElement) {
          element.focus({ preventScroll: true });
        }

        return document.activeElement !== document.body;
      });
    };

    const handleMouseUp = () => {
      const pressed = pressedElementRef.current;

      isPressedRef.current = false;
      pressedElementRef.current = null;

      if (isLeftByPressRef.current) {
        scheduleFocusLeave();
      }

      if (pressed) {
        clearTimeout(restoreTimeoutIdRef.current);
        restoreTimeoutIdRef.current = setTimeout(() => {
          if (document.activeElement === document.body) {
            restoreFocus(pressed);
          }
        });
      }
    };

    document.addEventListener('mousedown', handleMouseDown, true);
    document.addEventListener('mouseup', handleMouseUp, true);
    document.addEventListener('dragend', handleMouseUp, true);
    document.addEventListener('contextmenu', handleMouseUp, true);

    return () => {
      document.removeEventListener('mousedown', handleMouseDown, true);
      document.removeEventListener('mouseup', handleMouseUp, true);
      document.removeEventListener('dragend', handleMouseUp, true);
      document.removeEventListener('contextmenu', handleMouseUp, true);
      clearTimeout(timeoutIdRef.current);
      clearTimeout(restoreTimeoutIdRef.current);
      pressedElementRef.current = null;
      isPressedRef.current = false;
      isLeftByPressRef.current = false;
    };
  }, [isOpened, scheduleFocusLeave]);

  /**
   * The browser moves the focus of a removed element to the body, where
   * the keys of the list do not reach: the options take it instead.
   */
  useLayoutEffect(() => {
    const box = boxRef.current;

    if (!isOpened || !box) {
      return undefined;
    }

    const observer = new MutationObserver(() => {
      const focused = focusedElementRef.current;

      if (
        focused &&
        !focused.isConnected &&
        document.activeElement === document.body
      ) {
        focusedElementRef.current = null;
        listRef.current?.focus({ preventScroll: true });
      }
    });

    observer.observe(box, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      focusedElementRef.current = null;
    };
  }, [isOpened, boxRef, listRef]);

  const onFocusCapture = useCallback<UseListFocusLeaveResult['onFocusCapture']>(
    (event) => {
      clearTimeout(timeoutIdRef.current);
      isLeftByPressRef.current = false;
      focusedElementRef.current = event.target;
    },
    []
  );

  /**
   * A press on a part of the box that cannot take the focus, such as
   * the scrollbar or the text of the footer, would move it to the body.
   * The press keeps it where it is, and the text there is not selected.
   * A press on a draggable element is left alone: without `mousedown`
   * the browser does not start the drag.
   */
  const onMouseDown = useCallback<UseListFocusLeaveResult['onMouseDown']>(
    (event) => {
      const box = boxRef.current;
      const { target } = event;

      if (!box || !(target instanceof Element) || !box.contains(target)) {
        return;
      }

      const focusable = target.closest<HTMLElement>(FOCUSABLE_SELECTOR);
      const draggable = target.closest('[draggable="true"]');
      const isFocusable = focusable !== null && box.contains(focusable);

      pressedElementRef.current = isFocusable ? focusable : box;

      if (!isFocusable && (!draggable || !box.contains(draggable))) {
        event.preventDefault();
      }
    },
    [boxRef]
  );

  const hasFocusInContent = useCallback(() => {
    return focusedElementRef.current === document.activeElement;
  }, []);

  const consumeFocusLeaveByPress = useCallback(() => {
    const leftByPress = isLeftByPressRef.current;

    if (leftByPress) {
      clearTimeout(timeoutIdRef.current);
      isLeftByPressRef.current = false;
    }

    return leftByPress;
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

  return {
    hasFocusInContent,
    onFocusCapture,
    onBlurCapture,
    onMouseDown,
    consumeFocusLeaveByPress,
  };
};
