import { type ReactNode } from 'react';

/**
 * Tells whether React draws anything for the node. Unlike a plain check, `0`
 * counts as content.
 */
export const hasContent = (node: ReactNode): boolean => {
  return Boolean(node) || node === 0;
};
