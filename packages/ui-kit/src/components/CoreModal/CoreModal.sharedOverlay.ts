import { createContext } from 'react';

import { type OverlayNodeProps } from './components/Overlay/OverlayNode';

/**
 * Everything the overlay shows, except for the window itself.
 */
export type OverlayView = Omit<OverlayNodeProps, 'children'>;

/**
 * Overlay of `BaseModal.Suspense`. The loader draws in it first, then the window
 * that has been loaded.
 */
export interface SharedOverlay {
  /**
   * `null` until the overlay is on the screen.
   */
  node: HTMLDivElement | null;
  /**
   * Tells whether the modal with this id draws in the overlay. Called in the
   * render in which the modal appears, maybe several times.
   */
  join: (modalId: string) => boolean;
  /**
   * Puts the overlay above everything that has opened after it.
   */
  raise: () => void;
  update: (modalId: string, view: OverlayView) => void;
  leave: (modalId: string) => void;
}

export const SharedOverlayContext = createContext<SharedOverlay | null>(null);
