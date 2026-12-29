import type React from 'react';

import { type CheckboxesDropdownIconThemeType } from './Icon.themes';

/**
 * Props of the icon of an option. `ref`, `className` and the rest
 * of the props go to the `span`.
 */
export interface IconProps extends React.ComponentPropsWithoutRef<'span'> {
  /**
   * Theme of the size of the icon and of the spacing after it.
   */
  theme: CheckboxesDropdownIconThemeType;
  /**
   * The icon, placed in a square of the icon size of the theme.
   */
  children: React.ReactNode;
}
