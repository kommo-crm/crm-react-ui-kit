import { type RefObject } from 'react';

import { type DropdownListPlacement } from '@ui-kit/components/DropdownList';

/**
 * Elements the list has to fit in besides the viewport, like Radix
 * `collisionBoundary`.
 */
export type CollisionBoundary = Element | null | Array<Element | null>;

/**
 * Offsets of the list from its anchor set by CSS, in pixels.
 */
export interface ListCssOffsets {
  /**
   * Computed `top` in the 'bottom' placement.
   */
  top?: number;
  /**
   * Computed `bottom` in the 'top' placement.
   */
  bottom?: number;
}

/**
 * Options for `useListPlacement`.
 */
export interface UseListPlacementOptions {
  /**
   * Whether the list is currently open.
   */
  isOpened?: boolean;
  /**
   * Ref to the element that gets the focus when the list opens.
   */
  focusRef: RefObject<HTMLElement>;
  /**
   * Elements the list has to fit in besides the viewport.
   */
  collisionBoundary?: CollisionBoundary;
  /**
   * Whether the list flips above when it does not fit below.
   */
  avoidCollisions?: boolean;
}

/**
 * Result of `useListPlacement`.
 */
export interface UseListPlacementResult {
  /**
   * Vertical placement of the list, 'bottom' while closed.
   */
  placement: DropdownListPlacement;
  /**
   * Callback ref for the rendered list box.
   */
  setListRef: (node: HTMLElement | null) => void;
}
