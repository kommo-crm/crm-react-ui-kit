import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import type { ForkGroupTitleThemeType } from './Title.themes';

export interface TitleProps extends ComponentPropsWithoutRef<'span'> {
  /**
   * Object with CSS theme properties.
   */
  theme: ForkGroupTitleThemeType;
  /**
   * Labels the action. Accepts text and non-interactive elements. They flow
   * inline, and the consumer sets the spacing between them.
   */
  children?: ReactNode;
}
