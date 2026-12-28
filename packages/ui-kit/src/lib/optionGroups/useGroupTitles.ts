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
  elements: HTMLElement[],
  entries: UseGroupTitlesParams['entries'],
  index: number
) => {
  let group = -1;

  for (const [position, entry] of entries.entries()) {
    if (entry.type === 'option') {
      if (entry.index === index) {
        return { element: elements[position], group };
      }
    } else {
      const optionIndex = index - entry.options[0].index;

      group += 1;

      if (optionIndex < entry.options.length) {
        const [, options] = getChildren(elements[position]);

        return { element: getChildren(options)[optionIndex], group };
      }
    }
  }

  return null;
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
  const measure = useCallback(() => {
    const viewport = viewportRef.current;
    const list = listRef.current;

    if (!viewport || !list) {
      return null;
    }

    const elements = getChildren(list);
    const groups = elements.filter(
      (_, position) => entries[position]?.type === 'group'
    );
    const [title] = getChildren(groups[0]);
    const layout: GroupTitlesLayout = {
      stickyTitles,
      titleHeight: title?.getBoundingClientRect().height ?? 0,
      groupsCount: groups.length,
    };

    return {
      viewport,
      elements,
      groups,
      contentTop: viewport.getBoundingClientRect().top - viewport.scrollTop,
      layout,
    };
  }, [viewportRef, listRef, entries, stickyTitles]);

  /**
   * A pinned title does not tell where its group starts: we count from
   * the options, which stay in the flow.
   */
  const scrollToGroup = useCallback(
    (group: number) => {
      const measured = measure();
      const [, options] = getChildren(measured?.groups[group]);

      if (measured && options) {
        const { viewport, contentTop, layout } = measured;

        viewport.scrollTop = getGroupScrollTop(
          layout,
          group,
          options.getBoundingClientRect().top - contentTop
        );
      }
    },
    [measure]
  );

  const scrollToOption = useCallback(
    (index: number) => {
      const measured = measure();
      const option = measured && findOption(measured.elements, entries, index);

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
