import type { ComponentPropsWithoutRef, ReactNode } from 'react';

export interface IconProps extends ComponentPropsWithoutRef<'span'> {
  /**
   * Displays a decorative graphic in the icon field.
   */
  children?: ReactNode;
}
