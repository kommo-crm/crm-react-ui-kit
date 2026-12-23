import type React from 'react';

/**
 * Props of the border of the closed dropdown. `ref`, `className` and the rest
 * of the props go to the `div` with the border.
 */
export interface ButtonProps extends React.ComponentPropsWithoutRef<'div'> {
  /**
   * `CheckboxesDropdown.CheckboxSelectAll`, `CheckboxesDropdown.Value` and
   * `CheckboxesDropdown.Arrow`.
   */
  children: React.ReactNode;
}
