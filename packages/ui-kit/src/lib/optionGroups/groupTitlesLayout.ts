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
   * Height of a title, the same for all titles of the list.
   */
  titleHeight: number;
  /**
   * Number of the titles that the list shows.
   */
  titlesCount: number;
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
   * Number of the titles above the option.
   */
  titlesAbove: number;
}

/**
 * Returns the number of the titles pinned above and below an option.
 */
const getPinnedTitles = (
  { stickyTitles, titlesCount }: GroupTitlesLayout,
  titlesAbove: number
) =>
  stickyTitles === 'single'
    ? { above: Math.min(titlesAbove, 1), below: 0 }
    : { above: titlesAbove, below: titlesCount - titlesAbove };

/**
 * Returns the scroll position that puts a title at its place among the pinned
 * ones, with the first option of its group right under it. `titlesAbove` counts
 * the title itself too, `optionsTop` is the top of the options of the group
 * in the scrolled content.
 */
export const getTitleScrollTop = (
  layout: GroupTitlesLayout,
  titlesAbove: number,
  optionsTop: number
) =>
  optionsTop - getPinnedTitles(layout, titlesAbove).above * layout.titleHeight;

/**
 * Returns the scroll position that puts an option in the middle of the area
 * between the pinned titles.
 */
export const getOptionScrollTop = (
  layout: GroupTitlesLayout,
  { top, height, titlesAbove }: OptionBox,
  viewportHeight: number
) => {
  const { above, below } = getPinnedTitles(layout, titlesAbove);
  const areaTop = above * layout.titleHeight;
  const areaHeight = viewportHeight - (above + below) * layout.titleHeight;

  return top - areaTop - (areaHeight - height) / 2;
};
