import { type FocusEvent, useLayoutEffect, useRef } from 'react';

import { createFocusTrap, type FocusTrap } from './createFocusTrap.js';

import {
  type FocusScopeOptions,
  type FocusScopeProps,
} from './useFocusScope.types.js';

/**
 * Moves the focus into the element, keeps it there while the element is the top
 * layer, and returns it back when the element closes.
 *
 * Returns the props to spread on the scope element.
 */
export const useFocusScope = (
  node: HTMLElement | null,
  options: FocusScopeOptions = {}
): FocusScopeProps => {
  const { isOpen = true } = options;

  const trapRef = useRef<FocusTrap | null>(null);
  const openerRef = useRef<Element | null>(null);
  const wasOpenRef = useRef(false);

  /**
   * `autoFocus` works during the commit that mounts the element, before any
   * effect. The render that precedes it is the last chance to see what was
   * focused. An element may also be mounted closed and opened later.
   */
  if ((!node || !wasOpenRef.current) && typeof document !== 'undefined') {
    openerRef.current = document.activeElement;
  }

  useLayoutEffect(() => {
    wasOpenRef.current = isOpen;
  });

  useLayoutEffect(() => {
    if (!node || !isOpen) {
      return;
    }

    /**
     * An element opened again keeps its trap.
     */
    const trap = (trapRef.current ??= createFocusTrap(node));

    trap.hold(openerRef.current);

    return () => {
      trap.release();
    };
  }, [node, isOpen]);

  /**
   * Declared after the effect above, so the trap is destroyed after it lets
   * the focus go.
   */
  useLayoutEffect(() => {
    return () => {
      trapRef.current?.destroy();
      trapRef.current = null;
    };
  }, [node]);

  return {
    onFocusCapture: (event: FocusEvent) => {
      trapRef.current?.addOwnEvent(event.nativeEvent);
    },
  };
};
