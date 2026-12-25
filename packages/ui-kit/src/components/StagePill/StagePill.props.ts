import type React from 'react';

import { type StagePillThemeType } from './StagePill.themes';

/**
 * `ref`, `className`, `style` and the rest attributes go to the root `<span>`,
 * not to the inner one that holds the parts.
 */
export interface StagePillProps
  extends Omit<React.ComponentPropsWithoutRef<'span'>, 'color'> {
  /**
   * Object with CSS properties of the theme.
   */
  theme: StagePillThemeType;
  /**
   * `StagePill.Pipeline` followed by `StagePill.Stage`.
   */
  children?: React.ReactNode;
}
