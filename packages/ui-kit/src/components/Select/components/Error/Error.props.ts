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
   * Content of the row, e.g. the error text and a retry link. The text
   * shrinks with an ellipsis, the link stays whole.
   */
  children: ReactNode;
  /**
   * Custom CSS class of the row.
   */
  className?: string;
};
