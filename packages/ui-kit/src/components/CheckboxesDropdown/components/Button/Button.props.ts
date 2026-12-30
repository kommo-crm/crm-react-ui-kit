import type React from 'react';

import { type CheckboxesDropdownButtonThemeType } from './Button.themes';

/**
 * Props of the border of the closed dropdown. `ref`, `className` and the rest
 * of the props go to the `div` with the border.
 */
export interface ButtonProps extends React.ComponentPropsWithoutRef<'div'> {
  /**
   * Theme of the border, the focus border, the background and the spacing
   * between the parts.
   */
  theme: CheckboxesDropdownButtonThemeType;
  /**
   * Shows a spinner in place of the arrow and blocks the checkbox
   * of the button while the options load.
   * @default false
   */
  isLoading?: boolean;
  /**
   * `CheckboxesDropdown.CheckboxSelectAll`, `CheckboxesDropdown.Value` and
   * `CheckboxesDropdown.Arrow`. `Value` has to be a direct child: inside
   * a wrapper its focus does not color the border.
   */
  children: React.ReactNode;
}
