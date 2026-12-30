import type { ComponentPropsWithoutRef } from 'react';

import type { TooltipArrowThemeType } from './Arrow.themes';

/**
 * The arrow is two svg elements: the fill lies over the border. `className` and
 * `ref` target the fill, the rest props go to both.
 */
export interface TooltipArrowProps extends ComponentPropsWithoutRef<'svg'> {
  /**
   * Object with CSS theme properties.
   */
  theme: TooltipArrowThemeType;
  /**
   * Class of the arrow border. `className` goes to the fill.
   */
  borderClassName?: string;
}
