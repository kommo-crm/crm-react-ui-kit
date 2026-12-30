import { useCallback, useLayoutEffect, useState } from 'react';

import { useCoreModalContext } from '@ui-kit/components/CoreModal/CoreModal.context';

import { type FixedTopOptions, type FixedTopResult } from './useFixedTop.types';

const DISPLAY_NAME = 'BaseModal.Dialog';

/**
 * Remembers where the centered window stands. While `top` is `undefined`, the
 * window has to be centered by the styles: it is measured in this state.
 */
export const useFixedTop = (options: FixedTopOptions): FixedTopResult => {
  const { scrollAreaRef, contentRef, isEnabled } = options;

  const { isOpen, overlayNode } = useCoreModalContext(DISPLAY_NAME);

  const [top, setTop] = useState<number>();

  const center = useCallback(() => setTop(undefined), []);

  /**
   * A window that is opened again while it closes stays mounted. The effect goes
   * before the measurement, or it would erase the result of the same commit.
   */
  useLayoutEffect(() => {
    if (isOpen) {
      center();
    }
  }, [isOpen, isEnabled, center]);

  useLayoutEffect(() => {
    if (
      !isEnabled ||
      top !== undefined ||
      !overlayNode ||
      !scrollAreaRef.current ||
      !contentRef.current
    ) {
      return;
    }

    /**
     * The scroll area is measured, not the window: the window may be scrolled.
     */
    const offset =
      scrollAreaRef.current.getBoundingClientRect().top -
      overlayNode.getBoundingClientRect().top;

    const { paddingTop } = getComputedStyle(contentRef.current);

    /**
     * In jsdom the padding is an empty string.
     */
    setTop(offset + (parseFloat(paddingTop) || 0));
  }, [isEnabled, top, overlayNode, scrollAreaRef, contentRef]);

  return { top: isEnabled ? top : undefined, center };
};
