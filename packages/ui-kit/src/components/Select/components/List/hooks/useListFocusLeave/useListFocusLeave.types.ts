import {
  type FocusEventHandler,
  type MouseEventHandler,
  type RefObject,
} from 'react';

/**
 * Options for `useListFocusLeave`.
 */
export interface UseListFocusLeaveOptions {
  /**
   * Flag, whether the list is open.
   */
  isOpened: boolean;
  /**
   * Ref to the list box.
   */
  boxRef: RefObject<HTMLElement>;
  /**
   * Ref to the list of the options: its own focus does not count
   * as focusable content of the box.
   */
  listRef: RefObject<HTMLElement>;
  /**
   * Callback on the focus leaving the list box for an element outside it.
   */
  onFocusLeave: () => void;
}

/**
 * Handlers for the list box. React calls them for the content
 * rendered through portals too.
 */
export interface UseListFocusLeaveResult {
  /**
   * Whether a React descendant, including a part in a portal, holds focus.
   */
  hasFocusInContent: () => boolean;
  /**
   * Keeps the list open when the focus stays in the list content and notes
   * the element that has it.
   */
  onFocusCapture: FocusEventHandler<HTMLElement>;
  /**
   * Waits for the focus that leaves the list box.
   */
  onBlurCapture: FocusEventHandler<HTMLElement>;
  /**
   * Keeps the focus in place on a press of a part of the box that cannot
   * take it.
   */
  onMouseDown: MouseEventHandler<HTMLElement>;
  /**
   * Consumes the focus leave for this click and cancels the pending
   * fallback for a press that ended without a click.
   */
  consumeFocusLeaveByPress: () => boolean;
}
