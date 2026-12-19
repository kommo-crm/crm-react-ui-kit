import type { ComponentPropsWithoutRef } from 'react';

import type { ForkGroupThemeType } from './ForkGroup.themes';

export interface ForkGroupProps extends ComponentPropsWithoutRef<'ul'> {
  /**
   * Sets the visual theme for the list and its action cards.
   */
  theme: ForkGroupThemeType;
}
