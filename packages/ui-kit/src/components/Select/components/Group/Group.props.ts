import { type ComponentPropsWithoutRef, type ReactNode } from 'react';

import { type SelectGroupThemeType } from './Group.theme';

/**
 * Props of a group of options, a direct child of `Select.Options`. `ref`,
 * `className` and the rest of the props go to the `li` around the title
 * and the options. The `li` has no box of its own (`display: contents`).
 */
export interface SelectGroupProps
  extends Omit<ComponentPropsWithoutRef<'li'>, 'title' | 'children'> {
  /**
   * Theme of the group title.
   */
  theme: SelectGroupThemeType;
  /**
   * Name of the group. It sticks while the list scrolls, a click scrolls
   * the list to the group. One line, a longer name ends with an ellipsis
   * and shows in full in the native tooltip.
   */
  title: string;
  /**
   * Options of the group. A direct child with the prop `item` is an option,
   * as in `Select.Options`. The other children follow the options. A group
   * without a shown option is not rendered.
   */
  children: ReactNode;
  /**
   * Custom CSS class of the `li`.
   */
  className?: string;
}
