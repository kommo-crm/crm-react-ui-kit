import { type ComponentPropsWithoutRef, ReactNode } from 'react';

/**
 * Props of the options part. `ref`, `className` and the rest of the props go
 * to the `ul` with the options inside the scrollable area.
 */
export type OptionListProps = Omit<
  ComponentPropsWithoutRef<'ul'>,
  'children'
> & {
  /**
   * Options of the list, each one a `Select.Item`. The index of an option
   * is its position among the children.
   */
  children: ReactNode;
  /**
   * Custom CSS class of the `ul` with the options.
   */
  className?: string;
};
