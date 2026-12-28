import { type RefObject } from 'react';

export interface UseListPositionOptions {
  /**
   * Whether the list is open.
   */
  isOpened: boolean;
  /**
   * Panel of the list that the hook places.
   */
  popupRef: RefObject<HTMLDivElement>;
  /**
   * Button of the Select. A list that opens up is attached to it.
   */
  buttonRef: RefObject<HTMLButtonElement>;
  /**
   * Element that a list that opens up is aligned with, in place of the
   * button. Without the element the list is aligned with the button.
   */
  anchorRef?: RefObject<HTMLElement>;
  /**
   * Node of the portal. A new one places the open list again.
   */
  container?: Element | DocumentFragment | null;
  /**
   * Whether the panel has a search field. The field changes the inset of
   * the panel, so a field that mounts or unmounts places the open list again.
   */
  isSearchable?: boolean;
  /**
   * Moves the focus to the list. Called when a list that opened hidden is
   * shown and nothing on the page has the focus. Keep it stable: a new
   * function places the open list again.
   */
  onFocusRequest: () => void;
}
