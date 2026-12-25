import { type ComponentPropsWithoutRef, type ReactNode } from 'react';

import { type SelectStatusThemeType } from '../Status';

/**
 * Props of `Select.Error`. `ref`, `className` and the rest of the props go
 * to the row.
 */
export type SelectErrorProps = Omit<
  ComponentPropsWithoutRef<'div'>,
  'children'
> & {
  /**
   * Object with CSS properties of the theme: `SelectStatusTheme`.
   */
  theme: SelectStatusThemeType;
  /**
   * Content of the row, e.g. the error text and a retry link. The first
   * child shrinks and the others stay whole: put a long text into an element
   * with an ellipsis, e.g. `Text` with `isEllipsis`. The row puts no space
   * between the children: set it on them.
   */
  children: ReactNode;
  /**
   * Custom CSS class of the row.
   */
  className?: string;
};
