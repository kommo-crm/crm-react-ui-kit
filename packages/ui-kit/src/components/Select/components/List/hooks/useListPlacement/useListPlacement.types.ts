import { type RefObject } from 'react';

import { type DropdownListPlacement } from '@ui-kit/components/DropdownList';

/**
 * Elements the list has to fit in besides the viewport, like Radix
 * `collisionBoundary`.
 */
export type CollisionBoundary = Element | null | Array<Element | null>;

/**
 * Inline position of the flipped list.
 */
export interface ListPlacementStyle {
  /**
   * Always `auto`: the flipped list is held by its bottom.
   */
  top: 'auto';
  /**
   * Distance from the bottom of the anchor, equal to the `top`
   * of the list below the anchor.
   */
  bottom: string;
}

/**
 * Options for `useListPlacement`.
 */
export interface UseListPlacementOptions {
  /**
   * Flag, whether the list is currently open.
   */
  isOpened?: boolean;
  /**
   * Ref to the element that gets the focus when the list opens.
   */
  focusRef: RefObject<HTMLElement>;
  /**
   * Whether focus has reached a part of the box, including a portal.
   */
  hasFocusInContent?: () => boolean;
  /**
   * Ref to the list box: the focus inside it stays on open,
   * the page scrolls to show it.
   */
  boxRef: RefObject<HTMLElement>;
  /**
   * Elements the list has to fit in besides the viewport.
   */
  collisionBoundary?: CollisionBoundary;
  /**
   * Flag, whether the list flips above when it does not fit below.
   * @default DEFAULT_AVOID_COLLISIONS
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
   * Inline position of the list box; undefined while the list is below
   * and CSS positions it.
   */
  style?: ListPlacementStyle;
  /**
   * Callback ref for the rendered list box.
   */
  setListRef: (node: HTMLElement | null) => void;
}
