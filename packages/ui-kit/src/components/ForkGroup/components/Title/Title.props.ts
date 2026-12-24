import type { ComponentPropsWithoutRef, ReactNode } from 'react';

export interface TitleProps extends ComponentPropsWithoutRef<'span'> {
  /**
   * Labels the action. Accepts text and non-interactive elements. A gap
   * separates each element from the text next to it, so wrap formatted text
   * in one element: `<span>Plan <strong>Pro</strong></span>`.
   */
  children?: ReactNode;
}
