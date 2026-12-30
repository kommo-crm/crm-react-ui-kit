import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import type { ForkGroupThemeType } from './ForkGroup.themes';

export interface ForkGroupProps extends ComponentPropsWithoutRef<'ul'> {
  /**
   * Object with CSS theme properties.
   */
  theme: ForkGroupThemeType;
  /**
   * Renders the items in display and keyboard order.
   */
  children?: ReactNode;
}
