import {
  type ReactElement,
  type RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
} from 'react';

import { type OptionGroupsEntry } from './collectOptionGroups';
import {
  getFirstPinnedTitle,
  getGroupScrollTop,
  getOptionScrollTop,
  getPinnedTitlesCount,
  type GroupTitlesLayout,
} from './groupTitlesLayout';

/**
 * Variables of every title, which its styles read: the fractional index of
 * the first pinned title and the number of the pinned ones. The scroll area
 * does not hold them: the options would inherit them, and the browser would
 * restyle the whole list on a scroll.
 */
const FIRST_PINNED_VARIABLE = '--crm-ui-kit-option-groups-first-pinned';
const PINNED_COUNT_VARIABLE = '--crm-ui-kit-option-groups-pinned-count';

interface UseGroupTitlesParams {
  /**
   * Element that scrolls the list.
   */
  viewportRef: RefObject<HTMLElement>;
  /**
   * List whose children are the elements of the entries, in the same order.
   * The first child of a group is its title, the second one holds its options.
   */
  listRef: RefObject<HTMLElement>;
  /**
   * Options and groups that the list shows.
   */
  entries: OptionGroupsEntry<ReactElement, ReactElement>[];
}

/**
 * Returns the children as an array: `children.item()` of WebKit 18 can return
 * the first child in place of the last one after a pass over the collection.
 */
const getChildren = (element: Element | undefined) =>
  element ? (Array.from(element.children) as HTMLElement[]) : [];

/**
 * Returns the element of an option and the index of the last group at it;
 * -1 – the option stands before the groups.
 */
const findOption = (
  list: HTMLElement,
  entries: UseGroupTitlesParams['entries'],
  index: number
) => {
  const elements = getChildren(list);

  const options = entries.flatMap((entry, position) =>
    entry.type === 'option'
      ? elements[position]
      : getChildren(getChildren(elements[position])[1])
  );

  const groups = entries.filter(
    (entry) => entry.type === 'group' && entry.options[0].index <= index
  );

  return { element: options[index], group: groups.length - 1 };
};

/**
 * Pins the titles of the groups while the list scrolls and scrolls the list
 * to a group or an option with regard to the pinned titles.
 */
export const useGroupTitles = ({
  viewportRef,
  listRef,
  entries,
}: UseGroupTitlesParams) => {
  const entriesRef = useRef(entries);
  const hasTitles = entries.some(({ type }) => type === 'group');

  /**
   * Index of the first pinned title that the titles have; null – the list has
   * changed, and its titles have none.
   */
  const firstPinnedRef = useRef<number | null>(null);

  /**
   * A pinned title does not tell where its group starts: we count from
   * the options, which stay in the flow.
   */
  const measure = useCallback(() => {
    const viewport = viewportRef.current;
    const list = listRef.current;

    if (!viewport || !list) {
      return null;
    }

    const contentTop =
      viewport.getBoundingClientRect().top - viewport.scrollTop;
    const groupTops: number[] = [];
    let titleHeight = 0;

    const elements = getChildren(list);

    entriesRef.current.forEach((entry, position) => {
      const [title, options] = getChildren(elements[position]);

      if (entry.type === 'group' && title && options) {
        titleHeight = title.getBoundingClientRect().height;
        groupTops.push(
          options.getBoundingClientRect().top - contentTop - titleHeight
        );
      }
    });

    const layout: GroupTitlesLayout = { titleHeight, groupTops };

    return { viewport, list, contentTop, layout };
  }, [viewportRef, listRef]);

  /**
   * Moves the pinned titles to the current scroll position.
   */
  const updateTitles = useCallback(() => {
    const viewport = viewportRef.current;
    const list = listRef.current;
    const groupsCount = entriesRef.current.filter(
      ({ type }) => type === 'group'
    ).length;

    if (!viewport || !list || groupsCount === 0) {
      return;
    }

    /**
     * All titles stay pinned while they fit: the scroll position is not needed.
     */
    const count = getPinnedTitlesCount(groupsCount);
    const layout = count === groupsCount ? null : measure()?.layout;
    const first = layout ? getFirstPinnedTitle(layout, viewport.scrollTop) : 0;

    if (firstPinnedRef.current === first) {
      return;
    }

    firstPinnedRef.current = first;

    const elements = getChildren(list);

    entriesRef.current.forEach(({ type }, position) => {
      const [title] = getChildren(elements[position]);

      if (type === 'group' && title) {
        title.style.setProperty(PINNED_COUNT_VARIABLE, String(count));
        title.style.setProperty(FIRST_PINNED_VARIABLE, String(first));
      }
    });
  }, [measure, viewportRef, listRef]);

  const scrollToGroup = useCallback(
    (group: number) => {
      const measured = measure();

      if (measured) {
        measured.viewport.scrollTop = getGroupScrollTop(measured.layout, group);
        updateTitles();
      }
    },
    [measure, updateTitles]
  );

  const scrollToOption = useCallback(
    (index: number) => {
      const measured = measure();
      const option =
        measured && findOption(measured.list, entriesRef.current, index);

      if (!measured || !option?.element) {
        return;
      }

      const { viewport, contentTop, layout } = measured;
      const { top, height } = option.element.getBoundingClientRect();

      viewport.scrollTop = getOptionScrollTop(
        layout,
        { top: top - contentTop, height, group: option.group },
        viewport.clientHeight
      );
      updateTitles();
    },
    [measure, updateTitles]
  );

  /**
   * Runs before the browser paints: a changed list never shows the titles
   * of the previous one.
   */
  useLayoutEffect(() => {
    entriesRef.current = entries;
    firstPinnedRef.current = null;
    updateTitles();
  }, [entries, updateTitles]);

  /**
   * Sizes change without a scroll too: a picture loads in an option, a hidden
   * container of the list becomes visible. The elements of the list are new
   * only after it had no entries at all, and then it had no titles.
   */
  useEffect(() => {
    const viewport = viewportRef.current;
    const list = listRef.current;

    if (!hasTitles || !viewport || !list) {
      return undefined;
    }

    const observer = new ResizeObserver(updateTitles);

    observer.observe(viewport);
    observer.observe(list);

    return () => observer.disconnect();
  }, [hasTitles, updateTitles, viewportRef, listRef]);

  return { updateTitles, scrollToGroup, scrollToOption };
};
