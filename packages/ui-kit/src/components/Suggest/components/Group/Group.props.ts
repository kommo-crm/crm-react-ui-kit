import { type ComponentPropsWithoutRef, type ReactNode } from 'react';

/**
 * Props of a group of options, a direct child of `Suggest.List`. `ref`,
 * `className` and the rest of the props go to the `li` around the title and
 * the options, `aria-label` and `aria-labelledby` – to the `ul` of the options.
 * With `stickyTitles="stack"` the `li` has no box of its own
 * (`display: contents`).
 */
export interface GroupProps
  extends Omit<ComponentPropsWithoutRef<'li'>, 'children' | 'role'> {
  /**
   * `Suggest.GroupTitle` and the options, direct children. A group without
   * a matching option is not rendered. Without a title give the group
   * an `aria-label`.
   */
  children: ReactNode;
}
