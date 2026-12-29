import { useLayoutEffect, useRef } from 'react';

import { addLayer } from '@kommo-crm/page-layers/LayerStack';

import { type UsePageLayerOptions } from './usePageLayer.types';

/**
 * Puts an opened popup into the layer stack of the page, so a modal below
 * doesn't react to the Escape and the clicks that belong to the popup and
 * doesn't take the focus from it.
 *
 * The popup keeps its own closing logic.
 */
export const usePageLayer = (options: UsePageLayerOptions) => {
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
