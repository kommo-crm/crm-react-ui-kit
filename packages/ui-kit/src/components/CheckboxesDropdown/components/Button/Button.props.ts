import type React from 'react';

/**
 * Props of the button that opens the list. `ref`, `className` and the rest
 * of the props go to the native `button`.
 */
export interface ButtonProps extends React.ComponentPropsWithoutRef<'button'> {
  /**
   * Usually `CheckboxesDropdown.Value` and `CheckboxesDropdown.Arrow`.
   */
  children: React.ReactNode;
}
