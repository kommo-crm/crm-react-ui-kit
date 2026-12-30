import { type ComponentPropsWithoutRef, type ReactNode } from 'react';

/**
 * Props of a group of options, a direct child of `Select.Options`. `ref`,
 * `className` and the rest of the props go to the `li` around the title
 * and the options, `aria-label` goes to the `ul` with the options. In a stack
 * of titles the `li` has no box of its own (`display: contents`).
 */
export interface SelectGroupProps
  extends Omit<ComponentPropsWithoutRef<'li'>, 'children'> {
  /**
   * Title and options of the group. The title is a direct child
   * `Select.GroupTitle`; a group can go without it. A direct child with
   * the prop `item` is an option, as in `Select.Options`. The other children
   * follow the options. A group without a shown option is not rendered.
   */
  'children': ReactNode;
  /**
   * Name of the group for a screen reader. Pass it when the group has
   * no title.
   *
   * @default the text of `Select.GroupTitle`
   */
  'aria-label'?: string;
  /**
   * Custom CSS class of the `li`.
   */
  'className'?: string;
}
