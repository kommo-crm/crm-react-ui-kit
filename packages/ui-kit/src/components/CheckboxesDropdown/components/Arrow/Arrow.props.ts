import type React from 'react';

/**
 * Props of the arrow. `ref`, `className` and the rest of the props go
 * to the `span`.
 */
export interface ArrowProps extends React.ComponentPropsWithoutRef<'span'> {
  /**
   * Own icon in place of the arrow. While the options load, a spinner
   * is shown in its place.
   */
  children?: React.ReactNode;
}
