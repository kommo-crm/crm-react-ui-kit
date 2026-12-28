import type { ComponentPropsWithoutRef, ReactNode } from 'react';

export interface TitleProps extends ComponentPropsWithoutRef<'span'> {
  /**
   * Labels the action. Accepts text and non-interactive elements. They flow
   * inline, and the consumer sets the spacing between them.
   */
  children?: ReactNode;
}
