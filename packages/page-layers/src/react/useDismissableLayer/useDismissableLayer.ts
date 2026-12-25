import { type PointerEvent, useEffect, useLayoutEffect, useRef } from 'react';

import { type LayerHandle } from '../../LayerStack/index.js';
import { addLayer, setLayerClosing } from '../../LayerStack/LayerStack.js';

import {
  type DismissableLayerOptions,
  type DismissableLayerProps,
} from './useDismissableLayer.types.js';

import { isInEmptySpace } from './isInEmptySpace.js';
import { watchEscape } from './watchEscape.js';
import { watchOutsideClick } from './watchOutsideClick.js';

/**
 * Puts the element into the layer stack and closes it on Escape and on
 * an outside click while it is on top.
 *
 * Returns the props to spread on the layer element.
 */
export const useDismissableLayer = (
  node: HTMLElement | null,
  options: DismissableLayerOptions
): DismissableLayerProps => {
  const { isOpen = true } = options;

  const optionsRef = useRef(options);
  const layerRef = useRef<LayerHandle | null>(null);

  /**
   * Last press that React saw inside the layer. Its events bubble through
   * portals, so a press inside a list opened from the layer is here too.
   */
  const insidePressRef = useRef<Event | null>(null);

  optionsRef.current = options;

  useLayoutEffect(() => {
    if (!node || !isOpen) {
      return;
    }

    /**
     * An element opened again keeps its place in the stack.
     */
    setLayerClosing(node, false);

    layerRef.current ??= addLayer(node);

    return () => {
      setLayerClosing(node, true);
    };
  }, [node, isOpen]);

  useLayoutEffect(() => {
    return () => {
      layerRef.current?.remove();
      layerRef.current = null;
    };
  }, [node]);

  useEffect(() => {
    const { current: layer } = layerRef;

    if (!node || !isOpen || !layer) {
      return;
    }

    const isOutside = (event: Event) => {
      const target = event.target as Node;
      const { outsideElement } = optionsRef.current;

      return (
        insidePressRef.current !== event &&
        !node.contains(target) &&
        (!outsideElement || isInEmptySpace(target, node, outsideElement))
      );
    };

    const stopWatchingEscape = watchEscape(layer, (event) => {
      const { isDismissEnabled = true, onDismiss } = optionsRef.current;

      if (isDismissEnabled) {
        event.preventDefault();
        onDismiss('escape');
      }
    });

    const stopWatchingClicks = watchOutsideClick(layer, isOutside, () => {
      const { isDismissEnabled = true, onDismiss } = optionsRef.current;

      if (isDismissEnabled) {
        onDismiss('outside-click');
      }
    });

    return () => {
      stopWatchingEscape();
      stopWatchingClicks();
    };
  }, [node, isOpen]);

  return {
    onPointerDownCapture: (event: PointerEvent) => {
      insidePressRef.current = event.nativeEvent;
    },
  };
};
