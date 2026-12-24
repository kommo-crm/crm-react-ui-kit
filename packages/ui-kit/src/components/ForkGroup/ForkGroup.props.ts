import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import type { ForkGroupThemeType } from './ForkGroup.themes';

export interface ForkGroupProps extends ComponentPropsWithoutRef<'ul'> {
  /**
   * Sets the theme for the list and all its cards.
   */
  theme: ForkGroupThemeType;
  /**
   * Renders the items in display and keyboard order.
   */
  children?: ReactNode;
}
