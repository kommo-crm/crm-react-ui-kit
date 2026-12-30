import type { ReactNode } from 'react';

export interface FocusLossGuardProps {
  /**
   * Elements whose removal can take focus away from the page.
   */
  children: ReactNode;
  /**
   * Callback before the children leave the DOM, while focus is still on them.
   */
  onBeforeRemove: () => void;
}
