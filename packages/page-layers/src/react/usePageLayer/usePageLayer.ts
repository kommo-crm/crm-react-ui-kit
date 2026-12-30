import { useLayoutEffect, useRef } from 'react';

import { addLayer } from '../../LayerStack/index.js';

import { type PageLayerOptions } from './usePageLayer.types.js';

/**
 * Puts an opened popup into the layer stack of the page, so a window below
 * doesn't react to the Escape and the clicks that belong to the popup and
 * doesn't take the focus from it.
 *
 * The popup closes itself: a hook that also closes it is
 * `useDismissableLayer`.
 */
export const usePageLayer = (options: PageLayerOptions): void => {
  const { ref, isOpen } = options;

  const registeredElementRef = useRef<HTMLElement | null>(null);
  const unregisterRef = useRef<() => void>();

  /**
   * The layout effect registers the popup before the passive effects that move
   * the focus into it. It runs on every render, because the element of an open
   * popup may be replaced, for example by a change of its container.
   */
  useLayoutEffect(() => {
    const element = isOpen ? ref.current : null;

    if (element === registeredElementRef.current) {
      return;
    }

    unregisterRef.current?.();
    unregisterRef.current = undefined;
    registeredElementRef.current = element;

    if (!element) {
      return;
    }

    unregisterRef.current = addLayer(element).remove;
  });

  useLayoutEffect(() => {
    return () => {
      unregisterRef.current?.();
      unregisterRef.current = undefined;
      registeredElementRef.current = null;
    };
  }, []);
};
