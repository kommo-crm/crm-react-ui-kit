import { type ReactNode } from 'react';

export interface SharedOverlayProps {
  /**
   * Modal with a loader. It is shown while the code of the children is loading.
   */
  loader: ReactNode;
  /**
   * Window that draws in the overlay after the loader.
   */
  children: ReactNode;
}
