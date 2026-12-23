/**
 * Titles that stay in view while the list scrolls: only the one of the current
 * group, or all of them.
 */
export type StickyTitles = 'single' | 'stack';

export interface GroupTitlesLayout {
  /**
   * Titles that stay in view.
   */
  stickyTitles: StickyTitles;
  /**
   * Height of a title, the same for all groups of the list.
   */
  titleHeight: number;
  /**
   * Number of the groups that the list shows.
   */
  groupsCount: number;
}

export interface OptionBox {
  /**
   * Top of the option in the scrolled content.
   */
  top: number;
  /**
   * Height of the option.
   */
  height: number;
  /**
   * Index of the group above or around the option; -1 – the option stands
   * before the groups.
   */
  group: number;
}

/**
 * Returns the number of the titles pinned above and below the options
 * of a group.
 */
const getPinnedTitles = (
  { stickyTitles, groupsCount }: GroupTitlesLayout,
  group: number
) =>
  stickyTitles === 'single'
    ? { above: Math.min(group + 1, 1), below: 0 }
    : { above: group + 1, below: groupsCount - group - 1 };

/**
 * Returns the scroll position that puts the title of a group at its place
 * among the pinned titles, with the first option right under it. `optionsTop`
 * is the top of the options of the group in the scrolled content.
 */
export const getGroupScrollTop = (
  layout: GroupTitlesLayout,
  group: number,
  optionsTop: number
) => optionsTop - getPinnedTitles(layout, group).above * layout.titleHeight;

/**
 * Returns the scroll position that puts an option in the middle of the area
 * between the pinned titles.
 */
export const getOptionScrollTop = (
  layout: GroupTitlesLayout,
  { top, height, group }: OptionBox,
  viewportHeight: number
) => {
  const { above, below } = getPinnedTitles(layout, group);
  const areaTop = above * layout.titleHeight;
  const areaHeight = viewportHeight - (above + below) * layout.titleHeight;

  return top - areaTop - (areaHeight - height) / 2;
};
