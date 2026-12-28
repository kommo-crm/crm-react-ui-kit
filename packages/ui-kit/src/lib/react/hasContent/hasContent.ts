import { Children, type ReactNode } from 'react';

/**
 * Tells whether React draws anything for the node. `0` counts as content, an
 * empty array doesn't.
 */
export const hasContent = (node: ReactNode): boolean => {
  /**
   * `toArray` leaves out everything React skips, except for an empty string.
   */
  return Children.toArray(node).some((child) => child !== '');
};
