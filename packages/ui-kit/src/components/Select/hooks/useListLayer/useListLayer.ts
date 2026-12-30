import { useLayoutEffect } from 'react';

import { getRaisedZIndex } from '@ui-kit/lib/layer';

import { type UseListLayerOptions } from './useListLayer.types';

/**
 * Raises a list with `container` to the layer of its button when it opens, for
 * example above a window with a high `z-index`. A higher `z-index` from the
 * theme of the list stays.
 */
export const useListLayer = (options: UseListLayerOptions) => {
  const { isOpened, popupRef, buttonRef, container } = options;

  useLayoutEffect(() => {
    const popup = popupRef.current;
    const button = buttonRef.current;

    if (!isOpened || !container || !popup || !button) {
      return undefined;
    }

    popup.style.zIndex = String(getRaisedZIndex(button, popup) ?? '');

    return () => {
      popup.style.zIndex = '';
    };
  }, [isOpened, container, popupRef, buttonRef]);
};
