import type React from 'react';

/**
 * Props of the border of the closed dropdown. `ref`, `className` and the rest
 * of the props go to the `div` with the border.
 */
export interface ButtonProps extends React.ComponentPropsWithoutRef<'div'> {
  /**
   * Shows a spinner in place of the arrow and blocks the checkbox
   * of the button while the options load.
   * @default false
   */
  isLoading?: boolean;
  /**
   * `CheckboxesDropdown.CheckboxSelectAll`, `CheckboxesDropdown.Value` and
   * `CheckboxesDropdown.Arrow`.
   */
  children: React.ReactNode;
}
