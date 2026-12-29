import { type ComponentPropsWithoutRef, type ReactNode } from 'react';

import { type SelectGroupTitleThemeType } from './GroupTitle.theme';

/**
 * Props of the title of a group, a direct child of `Select.Group`. `ref`,
 * `className` and the rest of the props go to the `div` of the title.
 */
export interface SelectGroupTitleProps extends ComponentPropsWithoutRef<'div'> {
  /**
   * Object with CSS properties of the theme.
   */
  theme: SelectGroupTitleThemeType;
  /**
   * Name of the group, with an icon, a counter or a badge if needed. It takes
   * one line: a longer text ends with an ellipsis. A string shows in full in
   * the native tooltip; for elements pass `title`.
   */
  children: ReactNode;
}
