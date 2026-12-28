import type React from 'react';

/**
 * Props of the icon of an option. `ref`, `className` and the rest
 * of the props go to the `span`.
 */
export interface IconProps extends React.ComponentPropsWithoutRef<'span'> {
  /**
   * The icon, placed in a square of the icon size of the theme.
   */
  children: React.ReactNode;
}
