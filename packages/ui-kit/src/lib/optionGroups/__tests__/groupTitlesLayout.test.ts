import {
  getGroupScrollTop,
  getOptionScrollTop,
  type GroupTitlesLayout,
  type StickyTitles,
} from '../groupTitlesLayout';

const TITLE_HEIGHT = 36;
const OPTION_HEIGHT = 36;
const OPTIONS_PER_GROUP = 5;
const GROUP_HEIGHT = TITLE_HEIGHT + OPTIONS_PER_GROUP * OPTION_HEIGHT;
const VIEWPORT_HEIGHT = 261;

const createLayout = (
  stickyTitles: StickyTitles,
  groupsCount: number
): GroupTitlesLayout => ({
  stickyTitles,
  titleHeight: TITLE_HEIGHT,
  groupTops: Array.from({ length: groupsCount }, (_, i) => i * GROUP_HEIGHT),
});

/**
 * Tops of the titles in the scroll area at a scroll position.
 */
const getTitleTops = (
  { stickyTitles, groupTops }: GroupTitlesLayout,
  scrollTop: number
) =>
  groupTops.map((groupTop, index) => {
    const flowTop = groupTop - scrollTop;

    if (stickyTitles === 'single') {
      return Math.min(
        Math.max(0, flowTop),
        flowTop + GROUP_HEIGHT - TITLE_HEIGHT
      );
    }

    const max = VIEWPORT_HEIGHT - (groupTops.length - index) * TITLE_HEIGHT;

    return Math.max(index * TITLE_HEIGHT, Math.min(max, flowTop));
  });

describe('groupTitlesLayout', () => {
  it('should scroll a group to the top when one title is pinned', () => {
    const layout = createLayout('single', 6);

    expect(getGroupScrollTop(layout, 0)).toBe(0);
    expect(getGroupScrollTop(layout, 4)).toBe(4 * GROUP_HEIGHT);
  });

  it('should scroll a group to its place in the stack', () => {
    const layout = createLayout('stack', 6);

    expect(getGroupScrollTop(layout, 0)).toBe(0);
    expect(getGroupScrollTop(layout, 4)).toBe(
      4 * GROUP_HEIGHT - 4 * TITLE_HEIGHT
    );
  });

  it.each<[StickyTitles, number]>([
    ['single', 1],
    ['single', 3],
    ['single', 6],
    ['single', 12],
    ['stack', 1],
    ['stack', 3],
    ['stack', 6],
  ])(
    'should scroll every option clear of the pinned titles (%s, %i groups)',
    (stickyTitles, groupsCount) => {
      const layout = createLayout(stickyTitles, groupsCount);
      const maxScrollTop = Math.max(
        0,
        groupsCount * GROUP_HEIGHT - VIEWPORT_HEIGHT
      );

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

  it.each<[StickyTitles, number]>([
    ['single', VIEWPORT_HEIGHT],
    ['stack', VIEWPORT_HEIGHT - TITLE_HEIGHT],
  ])(
    'should center an option before the groups in the free area (%s)',
    (stickyTitles, areaHeight) => {
      const layout: GroupTitlesLayout = {
        stickyTitles,
        titleHeight: TITLE_HEIGHT,
        groupTops: [10 * OPTION_HEIGHT],
      };

      expect(
        getOptionScrollTop(
          layout,
          { top: 5 * OPTION_HEIGHT, height: OPTION_HEIGHT, group: -1 },
          VIEWPORT_HEIGHT
        )
      ).toBe(5 * OPTION_HEIGHT - (areaHeight - OPTION_HEIGHT) / 2);
    }
  );
});
