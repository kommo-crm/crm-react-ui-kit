import { useCallback, useEffect, useRef } from 'react';

import type {
  UseListFocusLeaveOptions,
  UseListFocusLeaveResult,
} from './useListFocusLeave.types';

const FOCUSABLE_SELECTOR =
  'a[href], button, input, select, textarea, [tabindex], [contenteditable]';

/**
 * Checks whether the list box holds focusable content besides the options,
 * such as a field in the footer.
 */
const hasOwnFocusableContent = (box: HTMLElement, list: HTMLElement | null) => {
  return Array.from(box.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).some(
    (element) =>
      element !== list &&
      !list?.contains(element) &&
      element.tabIndex >= 0 &&
      !element.matches(':disabled')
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

  useEffect(() => {
    return () => {
      clearTimeout(timeoutIdRef.current);
    };
  }, [isOpened]);

  const onFocusCapture = useCallback(() => {
    clearTimeout(timeoutIdRef.current);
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

      clearTimeout(timeoutIdRef.current);

      /**
       * React passes the focus of the content rendered through a portal
       * through the box after this blur: the list waits for it a task.
       */
      timeoutIdRef.current = setTimeout(() => {
        onFocusLeaveRef.current();
      });
    },
    [boxRef, listRef]
  );

  return { onFocusCapture, onBlurCapture };
};
