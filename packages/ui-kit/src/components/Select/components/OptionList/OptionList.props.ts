import { type ComponentPropsWithoutRef, ReactNode } from 'react';

import { type StickyTitles } from '@ui-kit/lib/optionGroups';

/**
 * Titles of the groups that stay in view while the list scrolls.
 */
export type SelectStickyTitles = StickyTitles;

/**
 * Props of the options part. `ref`, `className` and the rest of the props go
 * to the `ul` with the options inside the scrollable area.
 */
export type OptionListProps = Omit<
  ComponentPropsWithoutRef<'ul'>,
  'children'
> & {
  /**
   * Options and groups of the list, then other content. A direct child with
   * the prop `item` is an option: `Select.Item` or a wrapper that takes `item`.
   * A direct child `Select.Group` is a group of options.
   * Other children render after the options inside the scroll area.
   * The index of an option is its position among the shown options.
   */
  children: ReactNode;
  /**
   * Custom CSS class of the `ul` with the options.
   */
  className?: string;
  /**
   * Callback on scrolling to the end of the options, to load the next
   * portion. It is called again after the number of options changes,
   * and not while `Select.LoadingMore` is mounted or `Select.Loading`
   * is shown.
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
  stickyTitles?: SelectStickyTitles;
};
