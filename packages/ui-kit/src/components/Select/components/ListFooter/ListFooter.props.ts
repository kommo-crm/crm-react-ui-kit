import { HTMLAttributes, ReactNode } from 'react';

export interface ListFooterProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Content under the items, e.g. a form for a custom value.
   */
  children?: ReactNode;
  /**
   * Custom CSS class for component.
   */
  className?: string;
}
