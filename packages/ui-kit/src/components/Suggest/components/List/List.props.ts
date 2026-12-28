import { type ComponentPropsWithoutRef, type ReactNode } from 'react';

import { type StickyTitles } from '@ui-kit/lib/optionGroups';

/**
 * Titles of the groups that stay in view while the list scrolls.
 */
export type SuggestStickyTitles = StickyTitles;

/**
 * Props of the list. `ref`, `className` and the rest of the props go
 * to the `div` of the panel, which is on the page only while the list is open.
 */
export interface ListProps extends ComponentPropsWithoutRef<'div'> {
  /**
   * Options, groups and state rows, its direct children: a wrapper or
   * a fragment around them is not recognized.
   */
  children: ReactNode;
  /**
   * Titles of the groups that stay in view while the list scrolls.
   * `single` – only the title of the current group, at the top: the next one
   * pushes it out. `stack` – all titles: the passed ones collect at the top,
   * the next ones wait at the bottom. The titles of a stack take the place
   * of the options, so use `single` for a list with many groups.
   * @default 'single'
   */
  stickyTitles?: SuggestStickyTitles;
}
