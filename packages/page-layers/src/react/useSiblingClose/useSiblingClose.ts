import { useCallback, useLayoutEffect, useRef } from 'react';

import { addSibling, type SiblingHandle } from '../../Siblings/index.js';

import {
  type SiblingCloseOptions,
  type SiblingCloseResult,
} from './useSiblingClose.types.js';

/**
 * Closes the connected components opened from the same place when this one
 * opens, and lets them close it.
 *
 * The component doesn't become a layer: for that there is
 * `useDismissableLayer`.
 */
export const useSiblingClose = (
  options: SiblingCloseOptions
): SiblingCloseResult => {
  const { isOpen, openerRef, onSiblingOpen } = options;

  const siblingRef = useRef<SiblingHandle | null>(null);
  const onSiblingOpenRef = useRef(onSiblingOpen);

  onSiblingOpenRef.current = onSiblingOpen;

  /**
   * The layout effect closes the siblings before the browser paints the opened
   * component.
   */
  useLayoutEffect(() => {
    if (!isOpen) {
      return;
    }

    const sibling = addSibling({
      opener: openerRef.current,
      onSiblingOpen: () => onSiblingOpenRef.current(),
    });

    siblingRef.current = sibling;

    return () => {
      sibling.remove();
      siblingRef.current = null;
    };
  }, [isOpen]);

  /**
   * Does nothing while the component is closed.
   */
  const setHeld = useCallback((isHeld: boolean) => {
    siblingRef.current?.setHeld(isHeld);
  }, []);

  return { setHeld };
};
