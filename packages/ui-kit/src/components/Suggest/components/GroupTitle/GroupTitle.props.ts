import { type ComponentPropsWithoutRef, type ReactNode } from 'react';

import { type SuggestGroupTitleThemeType } from './GroupTitle.themes';

/**
 * Props of the title of a group, a direct child of `Suggest.Group`. A click
 * on it scrolls the list to the group; `stickyTitles` of `Suggest.List` pins it.
 * `ref`, `className` and the rest of the props go to the `div` of the title.
 */
export interface GroupTitleProps
  extends Omit<ComponentPropsWithoutRef<'div'>, 'children' | 'role'> {
  /**
   * Theme of the title. With `stickyTitles="stack"` all titles of a list need
   * the same height: the place of a title is counted from its own one.
   */
  theme: SuggestGroupTitleThemeType;
  /**
   * Background color of the title. Any CSS color, the same in both
   * appearances.
   *
   * @default the color of the theme
   */
  backgroundColor?: string;
  /**
   * Name of the group, one line. A string that does not fit shows in full in
   * the native tooltip; for elements pass `title`.
   */
  children: ReactNode;
}
