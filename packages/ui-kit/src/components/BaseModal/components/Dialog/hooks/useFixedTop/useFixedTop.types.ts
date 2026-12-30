import { type RefObject } from 'react';

export interface FixedTopOptions {
  scrollAreaRef: RefObject<HTMLElement>;
  /**
   * Block inside of the scroll area whose padding surrounds the window.
   */
  contentRef: RefObject<HTMLElement>;
  isEnabled: boolean;
}
