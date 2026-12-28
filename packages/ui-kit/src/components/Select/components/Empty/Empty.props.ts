import { type ComponentPropsWithoutRef, type ReactNode } from 'react';

import { type SelectStatusThemeType } from '../Status';

/**
 * Props of `Select.Empty`. `ref`, `className` and the rest of the props go
 * to its `div` with `role="status"`, which stays in the list box while
 * the list is open. It counts the options of `Select.Options`: without
 * `Select.Options` in the list box it shows nothing.
 */
export type SelectEmptyProps = Omit<
  ComponentPropsWithoutRef<'div'>,
  'children'
> & {
  /**
   * Object with CSS properties of the theme: `SelectStatusTheme`.
   */
  theme: SelectStatusThemeType;
  /**
   * Content of the row, e.g. “No options found”.
   */
  children: ReactNode;
  /**
   * Custom CSS class of the `div`.
   */
  className?: string;
};
