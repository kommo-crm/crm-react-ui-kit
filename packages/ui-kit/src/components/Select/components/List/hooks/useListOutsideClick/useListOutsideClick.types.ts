import { type FocusEventHandler, type RefObject } from 'react';

/**
 * An open list in the stack of `useListOutsideClick`.
 */
export interface OpenList {
  /**
   * The list whose content holds this one; null for a list
   * outside other lists.
   */
  outerList: OpenList | null;
}

/**
 * Options for `useListOutsideClick`.
 */
export interface UseListOutsideClickOptions {
  /**
   * Flag, whether the list is open: only an open list listens to the clicks.
   */
  isOpened: boolean;
  /**
   * Ref to the list box. The focus on a node of the list content
   * outside the box marks an open layer of that content.
   */
  boxRef: RefObject<HTMLElement>;
  /**
   * Callback on a click outside the list box and outside its content
   * rendered through portals.
   */
  onOutsideClick: (event: MouseEvent) => void;
}

/**
 * Handlers for the list box. React calls them for the content
 * rendered through portals too, so they tell its clicks and focus apart.
 */
export interface UseListOutsideClickResult {
  /**
   * The list for `OuterListContext` around the list content.
   */
  list: OpenList;
  /**
   * Marks the click as one inside the list.
   */
  onClickCapture: () => void;
  /**
   * Keeps the element of the list content that holds the focus.
   */
  onFocusCapture: FocusEventHandler<HTMLElement>;
  /**
   * Forgets the focused element of the list content.
   */
  onBlurCapture: FocusEventHandler<HTMLElement>;
  /**
   * Notes a press that starts in the list box: its click is not a click
   * outside wherever the pointer is released.
   */
  onPointerDownCapture: () => void;
}
