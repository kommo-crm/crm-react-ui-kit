import type React from 'react';

/**
 * Props of the text of a row. `ref`, `className` and the rest of the props
 * go to the `span`.
 */
export interface OptionProps extends React.ComponentPropsWithoutRef<'span'> {
  /**
   * Text of the row, cut with an ellipsis in one line.
   */
  children: React.ReactNode;
  /**
   * Native tooltip.
   * @default the text, when `children` is a string
   */
  title?: string;
}
