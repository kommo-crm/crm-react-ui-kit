import type { ComponentPropsWithoutRef, ReactNode } from 'react';

export interface DescriptionProps extends ComponentPropsWithoutRef<'span'> {
  /**
   * Provides supporting text that wraps below the title.
   */
  children?: ReactNode;
}
