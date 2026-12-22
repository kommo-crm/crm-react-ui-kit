import type React from 'react';

/**
 * Props of the error text. `ref`, `className` and the rest of the props go
 * to the `div`. The button refers to it by `id` through `aria-describedby`.
 */
export interface ErrorMessageProps
  extends React.ComponentPropsWithoutRef<'div'> {
  /**
   * Error text, cut with an ellipsis.
   */
  children: React.ReactNode;
}
