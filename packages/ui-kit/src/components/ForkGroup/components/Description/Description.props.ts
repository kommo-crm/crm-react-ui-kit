import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import type { ForkGroupDescriptionThemeType } from './Description.themes';

export interface DescriptionProps extends ComponentPropsWithoutRef<'span'> {
  /**
   * Object with CSS theme properties.
   */
  theme: ForkGroupDescriptionThemeType;
  /**
   * Provides supporting text that wraps below the title.
   */
  children?: ReactNode;
}
