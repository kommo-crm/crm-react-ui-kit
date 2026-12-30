import { useEffect, useLayoutEffect, useState } from 'react';

import { useCoreModalContext } from '@ui-kit/components/CoreModal/CoreModal.context';

import { type FixedTopOptions } from './useFixedTop.types';

const DISPLAY_NAME = 'BaseModal.Dialog';

/**
 * Remembers where the centered window stands and returns the distance from the
 * top of the overlay to it. Returns `undefined` while the window has to be
 * centered by the styles: it is measured in this state.
 */
export const useFixedTop = (options: FixedTopOptions) => {
  const { scrollAreaRef, contentRef, isEnabled } = options;

  const { isOpen, overlayNode } = useCoreModalContext(DISPLAY_NAME);

  const [top, setTop] = useState<number>();

  /**
   * A window that is opened again while it closes stays mounted. The effect goes
   * before the measurement, or it would erase the result of the same commit.
   */
  useLayoutEffect(() => {
    if (isOpen) {
      setTop(undefined);
    }
  }, [isOpen]);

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

  useEffect(() => {
    if (!isEnabled) {
      return;
    }

    const centerAgain = () => setTop(undefined);

    window.addEventListener('resize', centerAgain);

    return () => {
      window.removeEventListener('resize', centerAgain);
      centerAgain();
    };
  }, [isEnabled]);

  return isEnabled ? top : undefined;
};
