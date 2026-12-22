import type React from 'react';

/**
 * Props of the control. `ref`, `className` and the rest of the props go
 * to the `div` with the border.
 */
export interface ControlProps extends React.ComponentPropsWithoutRef<'div'> {
  /**
   * `CheckboxesDropdown.CheckboxSelectAll` and `CheckboxesDropdown.Button`.
   */
  children: React.ReactNode;
}
