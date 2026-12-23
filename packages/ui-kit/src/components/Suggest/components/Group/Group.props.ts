import { type ComponentPropsWithoutRef, type ReactNode } from 'react';

/**
 * Props of a group of options, a direct child of `Suggest.List`. `ref`,
 * `className` and the rest of the props go to the `li` around the title and
 * the options. With `stickyTitles="stack"` the `li` has no box of its own
 * (`display: contents`).
 */
export interface GroupProps
  extends Omit<ComponentPropsWithoutRef<'li'>, 'title' | 'children' | 'role'> {
  /**
   * Name of the group. A click on it scrolls the list to the group;
   * `stickyTitles` of `Suggest.List` pins it. One line, a longer name ends with
   * an ellipsis and shows in full in the native tooltip.
   */
  title: string;
  /**
   * Background color of the title. Any CSS color, the same in both themes.
   * Defaults to the color of the theme.
   */
  backgroundColor?: string;
  /**
   * Options of the group, its direct children. A group without a matching
   * option is not rendered.
   */
  children: ReactNode;
}
