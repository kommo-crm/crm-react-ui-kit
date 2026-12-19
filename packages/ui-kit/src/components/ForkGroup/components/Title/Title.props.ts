import type { ComponentPropsWithoutRef, ReactNode } from 'react';

export interface TitleProps extends ComponentPropsWithoutRef<'span'> {
  /**
   * Labels the action and may include a non-interactive badge.
   */
  children?: ReactNode;
}
