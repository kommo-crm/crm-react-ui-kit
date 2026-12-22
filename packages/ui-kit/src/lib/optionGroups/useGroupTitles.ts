import {
  type ReactElement,
  type RefObject,
  useCallback,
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
 * Variable of the scroll area with the fractional index of the first pinned
 * title. The styles of a title read it.
 */
const FIRST_PINNED_VARIABLE = '--crm-ui-kit-option-groups-first-pinned';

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
  entries: OptionGroupsEntry<ReactElement, ReactElement>[];
}

interface OptionPosition {
  element: Element;
  /**
   * Index of the last group at the option; -1 – it stands before the groups.
   */
  group: number;
}

/**
 * Returns the children as an array: `children.item()` of WebKit 18 can return
 * the first child in place of the last one after a pass over the collection.
 */
const getChildren = (element: Element | undefined) =>
  element ? Array.from(element.children) : [];

const findOption = (
  list: HTMLElement,
  entries: UseGroupTitlesParams['entries'],
  index: number
): OptionPosition | null => {
  const elements = getChildren(list);
  let group = -1;

  for (const [position, entry] of entries.entries()) {
    const isOption = entry.type === 'option';
    const firstIndex = isOption ? entry.index : entry.options[0].index;
    const count = isOption ? 1 : entry.options.length;

    if (!isOption) {
      group = entry.index;
    }

    if (index >= firstIndex && index < firstIndex + count) {
      const element = isOption
        ? elements[position]
        : getChildren(getChildren(elements[position])[1])[index - firstIndex];

      return element ? { element, group } : null;
    }
  }

  return null;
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
    const groups = entriesRef.current.filter(({ type }) => type === 'group');
    const viewport = viewportRef.current;

    if (!viewport || groups.length === 0) {
      return;
    }

    /**
     * All titles stay pinned while they fit: the scroll position is not needed.
     */
    const isFixed = getPinnedTitlesCount(groups.length) === groups.length;
    const layout = isFixed ? null : measure()?.layout;
    const first = layout ? getFirstPinnedTitle(layout, viewport.scrollTop) : 0;

    viewport.style.setProperty(FIRST_PINNED_VARIABLE, String(first));
  }, [measure, viewportRef]);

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

      if (!measured || !option) {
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
    updateTitles();
  }, [entries, updateTitles]);

  return { updateTitles, scrollToGroup, scrollToOption };
};
