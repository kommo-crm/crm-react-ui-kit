import { type RefObject } from 'react';

export interface UseListLayerOptions {
  /**
   * Whether the list is open.
   */
  isOpened: boolean;
  /**
   * Panel of the list that the hook raises.
   */
  popupRef: RefObject<HTMLDivElement>;
  /**
   * Button of the Select.
   */
  buttonRef: RefObject<HTMLButtonElement>;
  /**
   * Node of the portal. Without it the list lies in the Select and needs no
   * layer of its own.
   */
  container?: Element | DocumentFragment | null;
}
