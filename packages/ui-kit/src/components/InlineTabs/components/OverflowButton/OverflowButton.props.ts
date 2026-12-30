import type React from 'react';

import type { InlineTabsOverflowButtonThemeType } from './OverflowButton.themes';

/**
 * `ref`, `className` and the rest of the props go to the `button`.
 */
export interface OverflowButtonProps
  extends Omit<React.ComponentPropsWithoutRef<'button'>, 'children'> {
  /**
   * Theme of the button and of its menu.
   */
  'theme': InlineTabsOverflowButtonThemeType;
  /**
   * Name of the button for a screen reader. The number from its badge is added
   * to it.
   */
  'aria-label': string;
}
