import { type ReactElement, type RefObject, useCallback } from 'react';

import { type OptionGroupsEntry } from './collectOptionGroups';
import {
  getGroupScrollTop,
  getOptionScrollTop,
  type GroupTitlesLayout,
  type StickyTitles,
} from './groupTitlesLayout';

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
  /**
   * Titles that stay in view.
   */
  stickyTitles: StickyTitles;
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
 * Scrolls the list to a group or an option with regard to the pinned titles.
 * The styles pin the titles themselves: the hook does not listen to the scroll.
 */
export const useGroupTitles = ({
  viewportRef,
  listRef,
  entries,
  stickyTitles,
}: UseGroupTitlesParams) => {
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
    const layout: GroupTitlesLayout = {
      stickyTitles,
      titleHeight: 0,
      groupTops: [],
    };

    const elements = getChildren(list);

    entries.forEach((entry, position) => {
      const [title, options] = getChildren(elements[position]);

      if (entry.type === 'group' && title && options) {
        layout.titleHeight = title.getBoundingClientRect().height;
        layout.groupTops.push(
          options.getBoundingClientRect().top - contentTop - layout.titleHeight
        );
      }
    });

    return { viewport, list, contentTop, layout };
  }, [viewportRef, listRef, entries, stickyTitles]);

  const scrollToGroup = useCallback(
    (group: number) => {
      const measured = measure();

      if (measured) {
        measured.viewport.scrollTop = getGroupScrollTop(measured.layout, group);
      }
    },
    [measure]
  );

  const scrollToOption = useCallback(
    (index: number) => {
      const measured = measure();
      const option = measured && findOption(measured.list, entries, index);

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
    },
    [measure, entries]
  );

  return { scrollToGroup, scrollToOption };
};
