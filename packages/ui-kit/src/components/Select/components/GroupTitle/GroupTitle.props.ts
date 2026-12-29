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
   * one line: a longer text ends with an ellipsis.
   */
  children: ReactNode;
  /**
   * Native tooltip. It defaults to `children` when they are a string; with
   * elements inside pass it to show the full text of a cut title.
   */
  title?: string;
}
