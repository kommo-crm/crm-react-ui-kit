import { type RefObject } from 'react';

export interface FixedTopOptions {
  scrollAreaRef: RefObject<HTMLElement>;
  /**
   * Block inside of the scroll area whose padding surrounds the window.
   */
  contentRef: RefObject<HTMLElement>;
  isEnabled: boolean;
}

export interface FixedTopResult {
  /**
   * Distance from the top of the overlay to the window in pixels.
   */
  top: number | undefined;
  /**
   * Centers the window once more and remembers its new place.
   */
  center: () => void;
}
