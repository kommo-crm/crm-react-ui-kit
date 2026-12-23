import {
  getFirstPinnedTitle,
  getGroupScrollTop,
  getOptionScrollTop,
  getPinnedTitlesCount,
  type GroupTitlesLayout,
} from '../groupTitlesLayout';

const TITLE_HEIGHT = 36;
const OPTION_HEIGHT = 36;
const OPTIONS_PER_GROUP = 5;
const GROUP_HEIGHT = TITLE_HEIGHT + OPTIONS_PER_GROUP * OPTION_HEIGHT;
const VIEWPORT_HEIGHT = 261;

const createLayout = (groupsCount: number): GroupTitlesLayout => ({
  titleHeight: TITLE_HEIGHT,
  groupTops: Array.from({ length: groupsCount }, (_, i) => i * GROUP_HEIGHT),
});

/**
 * Tops of the titles in the scroll area at a scroll position.
 */
const getTitleTops = (layout: GroupTitlesLayout, scrollTop: number) => {
  const first = getFirstPinnedTitle(layout, scrollTop);
  const count = getPinnedTitlesCount(layout.groupTops.length);

  return layout.groupTops.map((flowTop, index) => {
    const min = (index - first) * TITLE_HEIGHT;

    const max =
      VIEWPORT_HEIGHT -
      (first + count - 1 - index) * TITLE_HEIGHT -
      TITLE_HEIGHT;

    return Math.max(min, Math.min(max, flowTop - scrollTop));
  });
};

describe('groupTitlesLayout', () => {
  it.each([
    [1, 1],
    [3, 3],
    [4, 4],
    [5, 4],
    [12, 4],
  ])('should pin the titles of %i groups: %i', (groupsCount, expected) => {
    expect(getPinnedTitlesCount(groupsCount)).toBe(expected);
  });

  it('should keep the first title pinned while all titles fit', () => {
    const layout = createLayout(4);

    expect(getFirstPinnedTitle(layout, 0)).toBe(0);
    expect(getFirstPinnedTitle(layout, 3 * GROUP_HEIGHT)).toBe(0);
  });

  it('should replace the first pinned title gradually as the next one reaches it', () => {
    const layout = createLayout(6);
    const second = GROUP_HEIGHT;

    expect(getFirstPinnedTitle(layout, second - TITLE_HEIGHT)).toBe(0);
    expect(getFirstPinnedTitle(layout, second - TITLE_HEIGHT / 2)).toBe(0.5);
    expect(getFirstPinnedTitle(layout, second)).toBe(1);
    expect(getFirstPinnedTitle(layout, 2 * GROUP_HEIGHT)).toBe(2);
  });

  it('should stop at the last four titles', () => {
    const layout = createLayout(6);

    expect(getFirstPinnedTitle(layout, 5 * GROUP_HEIGHT)).toBe(2);
  });

  it('should not divide by a title without a height', () => {
    const layout = { ...createLayout(6), titleHeight: 0 };

    expect(getFirstPinnedTitle(layout, layout.groupTops[1])).toBe(1);
  });

  it('should scroll a group to its place among the pinned titles', () => {
    const layout = createLayout(6);

    expect(getGroupScrollTop(layout, 1)).toBe(GROUP_HEIGHT);
    expect(getGroupScrollTop(layout, 2)).toBe(2 * GROUP_HEIGHT);
    expect(getGroupScrollTop(layout, 4)).toBe(
      4 * GROUP_HEIGHT - 2 * TITLE_HEIGHT
    );
  });

  it.each([1, 2, 4, 5, 6, 12])(
    'should scroll every option of %i groups clear of the pinned titles',
    (groupsCount) => {
      const layout = createLayout(groupsCount);
      const maxScrollTop = groupsCount * GROUP_HEIGHT - VIEWPORT_HEIGHT;

      for (let group = 0; group < groupsCount; group += 1) {
        for (let index = 0; index < OPTIONS_PER_GROUP; index += 1) {
          const top =
            layout.groupTops[group] + TITLE_HEIGHT + index * OPTION_HEIGHT;

          const scrollTop = Math.max(
            0,
            Math.min(
              maxScrollTop,
              getOptionScrollTop(
                layout,
                { top, height: OPTION_HEIGHT, group },
                VIEWPORT_HEIGHT
              )
            )
          );
          const optionTop = top - scrollTop;

          expect(optionTop).toBeGreaterThanOrEqual(0);
          expect(optionTop + OPTION_HEIGHT).toBeLessThanOrEqual(
            VIEWPORT_HEIGHT
          );

          const coveredBy = getTitleTops(layout, scrollTop).filter(
            (titleTop) =>
              titleTop < optionTop + OPTION_HEIGHT &&
              titleTop + TITLE_HEIGHT > optionTop
          );

          expect(coveredBy).toEqual([]);
        }
      }
    }
  );

  it('should center an option before the groups above the pinned titles', () => {
    const layout: GroupTitlesLayout = {
      titleHeight: TITLE_HEIGHT,
      groupTops: [10 * OPTION_HEIGHT],
    };

    expect(
      getOptionScrollTop(
        layout,
        { top: 5 * OPTION_HEIGHT, height: OPTION_HEIGHT, group: -1 },
        VIEWPORT_HEIGHT
      )
    ).toBe(
      5 * OPTION_HEIGHT - (VIEWPORT_HEIGHT - TITLE_HEIGHT - OPTION_HEIGHT) / 2
    );
  });
});
