import { createContext } from 'react';

/**
 * Comes from `showModal`, which removes its React root after the last modal in
 * it has left the page.
 */
export interface ModalPresence {
  /**
   * Has to be called when a modal is mounted. Returns the function to call when
   * its exit animation is over.
   */
  add: () => () => void;
}

export const ModalPresenceContext = createContext<ModalPresence | null>(null);
