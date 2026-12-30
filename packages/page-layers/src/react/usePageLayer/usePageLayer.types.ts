import { type RefObject } from 'react';

export interface PageLayerOptions {
  /**
   * Element of the opened popup.
   */
  ref: RefObject<HTMLElement>;
  isOpen: boolean;
}
