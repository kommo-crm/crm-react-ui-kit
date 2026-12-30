import { type ComponentPropsWithoutRef, type ReactNode } from 'react';

import { type StickyTitles } from '@ui-kit/lib/optionGroups';

import { type SuggestListThemeType } from './List.themes';

/**
 * Titles of the groups that stay in view while the list scrolls.
 */
export type SuggestStickyTitles = StickyTitles;

/**
 * Props of the list. `ref`, `className` and the rest of the props go
 * to the `div` of the panel, which is on the page only while the list is shown.
 */
export interface ListProps extends ComponentPropsWithoutRef<'div'> {
  /**
   * Theme of the panel. The parts inside have themes of their own.
   */
  theme: SuggestListThemeType;
  /**
   * Options, groups and rows, its direct children: a wrapper or a fragment
   * around them is not recognized.
   */
  children: ReactNode;
  /**
   * Marks the part of an option that matches the query.
   *
   * @default false
   */
  isHighlightEnabled?: boolean;
  /**
   * Called on scrolling to the end of the options, to load the next portion
   * from a server. The server searches too: pass `filter={null}` to
   * `Suggest.Field`. Without a match among the loaded options there is nothing
   * to scroll, and the next portion is not asked for.
   * Called again after the number of options changes, and not while
   * `Suggest.LoadingMore` is mounted or the options of a query are loading.
   * A list that fits without a scroll is at its end at once.
   */
  onLoadMore?: () => void;
  /**
   * Titles of the groups that stay in view while the list scrolls.
   * `single` – only the title of the current group, at the top: the next one
   * pushes it out. `stack` – all titles: the passed ones collect at the top,
   * the next ones wait at the bottom. The titles of a stack take the place
   * of the options, so use `single` for a list with many groups.
   *
   * @default 'single'
   */
  stickyTitles?: SuggestStickyTitles;
}
