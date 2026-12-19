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
  ListPlacementStyle,
  UseListPlacementOptions,
  UseListPlacementResult,
} from './useListPlacement.types';

/**
 * Flag, whether the list flips above when `avoidCollisions` is not passed.
 */
export const DEFAULT_AVOID_COLLISIONS = true;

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
 * Scrolls the page and the scrollable ancestors just enough to show the list.
 * jsdom has no `scrollIntoView`: without the check opening a Select
 * would throw in the unit tests of the consumers.
 */
const scrollPageToList = (box: HTMLElement | null) => {
  if (box && typeof box.scrollIntoView === 'function') {
    box.scrollIntoView({ block: 'nearest' });
  }
};

/**
 * Resolves the vertical placement of the list with floating-ui.
 * The list below the anchor is positioned by CSS, so the theme `top`
 * and a class of the consumer keep working: floating-ui only decides
 * whether it fits below or has to flip above.
 *
 * The anchor is the offset parent of the list, the box CSS positions it
 * against: the Select root or the positioned ancestor inside the portal.
 * The flipped list mirrors the 'bottom' one: its bottom is as far from the
 * bottom of the anchor as its top is from the top of the anchor.
 * The computed `top` is read while the list is below and kept for the flip.
 */
export const useListPlacement = (
  options: UseListPlacementOptions
): UseListPlacementResult => {
  const {
    isOpened = false,
    focusRef,
    hasFocusInContent,
    boxRef,
    collisionBoundary,
    avoidCollisions = DEFAULT_AVOID_COLLISIONS,
  } = options;

  /**
   * Middleware options are compared deeply on every render,
   * elements in them would be walked through, so the boundary is read lazily.
   */
  const collisionBoundaryRef = useRef(collisionBoundary);

  collisionBoundaryRef.current = collisionBoundary;

  /**
   * Offset parent of the list; undefined until the open list is measured,
   * null when the list has none and nothing can be calculated.
   */
  const [anchor, setAnchor] = useState<Element | null | undefined>(undefined);

  const cssTopRef = useRef<number | null>(null);
  const renderedPlacementRef = useRef<DropdownListPlacement>('bottom');

  const { refs, elements, placement, isPositioned } = useFloating({
    open: isOpened,
    placement: 'bottom',
    /**
     * Without the reference nothing is calculated and the list stays 'bottom'.
     */
    elements: { reference: avoidCollisions ? (anchor ?? null) : null },
    middleware: [
      offset((state) => {
        if (renderedPlacementRef.current === 'bottom') {
          cssTopRef.current =
            parseFloat(getComputedStyle(state.elements.floating).top) || 0;
        }

        return (cssTopRef.current ?? 0) - state.rects.reference.height;
      }),
      /**
       * A box that fits on neither side opens below: the page or the parent
       * scrolls to its rest. Above the edge nothing scrolls to the box.
       */
      flip(() => ({
        crossAxis: false,
        boundary: getFlipBoundary(collisionBoundaryRef.current),
        fallbackStrategy: 'initialPlacement',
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
    cssTopRef.current = null;
  }

  /**
   * The style goes inline: a class of the consumer that sets `top`
   * would otherwise keep it next to `bottom` and collapse the list.
   */
  const style: ListPlacementStyle | undefined =
    renderedPlacement === 'top'
      ? { top: 'auto', bottom: `${cssTopRef.current ?? 0}px` }
      : undefined;

  const listEl = elements.floating;

  /**
   * A box hidden by a class of the consumer, e.g. until the options load,
   * has no `offsetParent`: the anchor is read again once the box is shown.
   */
  useLayoutEffect(() => {
    if (!listEl) {
      setAnchor(undefined);

      return undefined;
    }

    setAnchor(listEl.offsetParent);

    if (listEl.offsetParent !== null || typeof ResizeObserver === 'undefined') {
      return undefined;
    }

    const observer = new ResizeObserver(() => {
      if (listEl.offsetParent !== null) {
        setAnchor(listEl.offsetParent);
        observer.disconnect();
      }
    });

    observer.observe(listEl);

    return () => {
      observer.disconnect();
    };
  }, [listEl]);

  /**
   * The content of the list box may take the focus on open,
   * e.g. a search field: the list does not take it back.
   * The page scrolls to the list only after the side is chosen,
   * otherwise it would scroll to the wrong side.
   */
  useLayoutEffect(() => {
    if (
      isOpened &&
      !hasFocusInContent?.() &&
      !boxRef.current?.contains(document.activeElement)
    ) {
      focusRef.current?.focus({ preventScroll: true });
    }
  }, [isOpened, focusRef, boxRef, hasFocusInContent]);

  const isSideChosen =
    isOpened && (!avoidCollisions || isPositioned || anchor === null);

  useLayoutEffect(() => {
    if (isSideChosen) {
      scrollPageToList(boxRef.current);
    }
  }, [isSideChosen, boxRef]);

  return {
    placement: renderedPlacement,
    style,
    setListRef: refs.setFloating,
  };
};
