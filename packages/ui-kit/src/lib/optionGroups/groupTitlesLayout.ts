/**
 * The most titles pinned at once: the title of the current group
 * and the nearest ones.
 */
const MAX_PINNED_TITLES = 4;

export interface GroupTitlesLayout {
  /**
   * Height of a title, the same for all groups of the list.
   */
  titleHeight: number;
  /**
   * Top of each group in the scrolled content, where its title stands
   * when it is not pinned.
   */
  groupTops: number[];
}

export interface OptionBox {
  /**
   * Top of the option in the scrolled content.
   */
  top: number;
  height: number;
  /**
   * Index of the group above or around the option; -1 – the option stands
   * before the groups.
   */
  group: number;
}

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(value, max));

export const getPinnedTitlesCount = (groupsCount: number) =>
  Math.min(groupsCount, MAX_PINNED_TITLES);

/**
 * Returns the largest index of the first pinned title: the last titles
 * collect at the top.
 */
const getLastFirstTitle = (groupsCount: number) =>
  groupsCount - getPinnedTitlesCount(groupsCount);

/**
 * Returns the index of the first pinned title when a group is the current one.
 */
const getFirstTitleOfGroup = (layout: GroupTitlesLayout, group: number) =>
  clamp(group, 0, getLastFirstTitle(layout.groupTops.length));

/**
 * Returns the fractional index of the first pinned title. It grows by one while
 * the next title travels its own height to the top edge: the next title pushes
 * the current one out, and a new one comes in at the bottom.
 */
export const getFirstPinnedTitle = (
  { titleHeight, groupTops }: GroupTitlesLayout,
  scrollTop: number
) => {
  const last = getLastFirstTitle(groupTops.length);

  return groupTops.slice(1, last + 1).reduce((first, groupTop) => {
    const distance = groupTop - scrollTop;

    if (distance <= 0) {
      return first + 1;
    }

    return distance < titleHeight ? first + 1 - distance / titleHeight : first;
  }, 0);
};

/**
 * Returns the scroll position that puts the title of a group at its place
 * among the pinned titles, with the first option right under it.
 */
export const getGroupScrollTop = (layout: GroupTitlesLayout, group: number) =>
  layout.groupTops[group] -
  (group - getFirstTitleOfGroup(layout, group)) * layout.titleHeight;

/**
 * Returns the scroll position that puts an option in the middle of the area
 * between the pinned titles.
 */
export const getOptionScrollTop = (
  layout: GroupTitlesLayout,
  { top, height, group }: OptionBox,
  viewportHeight: number
) => {
  const first = getFirstTitleOfGroup(layout, group);
  const titlesAbove = group - first + 1;
  const titlesBelow =
    getPinnedTitlesCount(layout.groupTops.length) - titlesAbove;

  const areaTop = titlesAbove * layout.titleHeight;
  const areaHeight =
    viewportHeight - (titlesAbove + titlesBelow) * layout.titleHeight;

  return top - areaTop - (areaHeight - height) / 2;
};
