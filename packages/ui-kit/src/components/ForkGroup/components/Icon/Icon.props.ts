import type { ComponentPropsWithoutRef, ReactNode } from 'react';

export interface IconProps
  extends Omit<ComponentPropsWithoutRef<'span'>, 'aria-hidden'> {
  /**
   * Displays a decorative graphic in the icon field.
   */
  children?: ReactNode;
}
