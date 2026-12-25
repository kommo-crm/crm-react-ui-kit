import { type RefObject } from 'react';

export interface UsePageLayerOptions {
  /**
   * Element of the opened popup.
   */
  ref: RefObject<HTMLElement>;
  /**
   * Whether the popup is open and its element is mounted.
   */
  isOpen: boolean;
}
