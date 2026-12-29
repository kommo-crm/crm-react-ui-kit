import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import type { ForkGroupIconThemeType } from './Icon.themes';

export interface IconProps
  extends Omit<ComponentPropsWithoutRef<'span'>, 'aria-hidden'> {
  /**
   * Object with CSS theme properties.
   */
  theme: ForkGroupIconThemeType;
  /**
   * Displays a decorative graphic in the icon field.
   */
  children?: ReactNode;
}
