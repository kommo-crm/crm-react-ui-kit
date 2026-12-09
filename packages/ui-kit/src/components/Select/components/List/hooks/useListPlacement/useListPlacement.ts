import { useLayoutEffect, useRef, useState } from 'react';
import {
  autoUpdate,
  type Boundary,
  flip,
  offset,
  useFloating,
} from '@floating-ui/react-dom';

import { type DropdownListPlacement } from '@ui-kit/components/DropdownList';

import type {
  CollisionBoundary,
  ListCssOffsets,
  UseListPlacementOptions,
  UseListPlacementResult,
} from './useListPlacement.types';

/**
 * Without explicit elements flip checks the clipping ancestors of the list,
 * like Radix does.
 */
const getFlipBoundary = (collisionBoundary?: CollisionBoundary): Boundary => {
  const elements = (
    Array.isArray(collisionBoundary) ? collisionBoundary : [collisionBoundary]
  ).filter((element): element is Element => Boolean(element));

  return elements.length > 0 ? elements : 'clippingAncestors';
};

/**
 * Resolves the vertical placement of the list with floating-ui.
 * The list itself stays positioned by CSS, so the theme offsets keep working:
 * floating-ui only decides whether it fits below or has to flip above.
 *
 * The anchor is the offset parent of the list, the box CSS positions it
 * against: the Select root or the positioned ancestor inside the portal.
 * The offset reproduces the CSS geometry for the overflow check: the list
 * starts at the `top` of the rendered 'bottom' placement and ends at the
 * `bottom` of the rendered 'top' placement, whatever sets them (the theme,
 * a consumer class or `auto`). The computed style holds only the rendered
 * placement, so each side is cached once seen; an unseen side falls back
 * to covering the anchor.
 */
export const useListPlacement = (
  options: UseListPlacementOptions
): UseListPlacementResult => {
  const {
    isOpened = false,
    focusRef,
    collisionBoundary,
    avoidCollisions = true,
  } = options;

  /**
   * Middleware options are compared deeply on every render,
   * elements in them would be walked through, so the boundary is read lazily.
   */
  const collisionBoundaryRef = useRef(collisionBoundary);

  collisionBoundaryRef.current = collisionBoundary;

  const [anchor, setAnchor] = useState<Element | null>(null);

  const cssOffsetsRef = useRef<ListCssOffsets>({});
  const renderedPlacementRef = useRef<DropdownListPlacement>('bottom');

  const { refs, elements, placement, isPositioned } = useFloating({
    open: isOpened,
    placement: 'bottom',
    /**
     * Without the reference nothing is calculated and the list stays 'bottom'.
     */
    elements: { reference: avoidCollisions ? anchor : null },
    middleware: [
      offset((state) => {
        const style = getComputedStyle(state.elements.floating);
        const cssOffsets = cssOffsetsRef.current;

        if (renderedPlacementRef.current === 'top') {
          cssOffsets.bottom = parseFloat(style.bottom) || 0;
        } else {
          cssOffsets.top = parseFloat(style.top) || 0;
        }

        const cssOffset =
          state.placement === 'top' ? cssOffsets.bottom : cssOffsets.top;

        return (cssOffset ?? 0) - state.rects.reference.height;
      }),
      flip(() => ({
        crossAxis: false,
        boundary: getFlipBoundary(collisionBoundaryRef.current),
      })),
    ],
    whileElementsMounted: autoUpdate,
  });

  /**
   * Until positioned the placement is left from the previous opening,
   * the 'bottom' list lets the first calculation measure its `top`.
   */
  const renderedPlacement: DropdownListPlacement =
    isOpened && avoidCollisions && isPositioned && placement === 'top'
      ? 'top'
      : 'bottom';

  renderedPlacementRef.current = renderedPlacement;

  if (!isOpened) {
    cssOffsetsRef.current = {};
  }

  const listEl = elements.floating;

  useLayoutEffect(() => {
    setAnchor(listEl ? listEl.offsetParent : null);
  }, [listEl]);

  /**
   * The placement is resolved asynchronously,
   * focusing the list before it would scroll the page to the wrong side.
   */
  useLayoutEffect(() => {
    if (isOpened) {
      focusRef.current?.focus({ preventScroll: true });
    }
  }, [isOpened, focusRef]);

  return {
    placement: renderedPlacement,
    setListRef: refs.setFloating,
  };
};
