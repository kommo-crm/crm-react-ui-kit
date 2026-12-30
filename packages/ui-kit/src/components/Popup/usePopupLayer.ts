import { type RefObject, useLayoutEffect, useState } from 'react';

import { getRaisedZIndex } from '@ui-kit/lib/layer';

/**
 * Raises the panel to the layer of its trigger, for example of a window with
 * a high `z-index`. Returns `undefined` when `z-index` of the panel itself is
 * enough.
 */
export const usePopupLayer = (
  anchor: HTMLElement,
  surface: RefObject<HTMLElement>
) => {
  const [raisedZIndex, setRaisedZIndex] = useState<number>();

  useLayoutEffect(() => {
    if (surface.current) {
      setRaisedZIndex(getRaisedZIndex(anchor, surface.current));
    }
  }, [anchor, surface]);

  return raisedZIndex;
};
