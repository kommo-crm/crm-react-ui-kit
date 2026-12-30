import { type ReactElement, type RefObject, useCallback } from 'react';

import { type OptionGroupsEntry } from './collectOptionGroups';
import {
  getOptionScrollTop,
  getTitleScrollTop,
  type StickyTitles,
} from './groupTitlesLayout';

type Entry = OptionGroupsEntry<ReactElement, ReactElement, ReactElement>;

interface UseGroupTitlesParams {
  /**
   * Element that scrolls the list.
   */
  viewportRef: RefObject<HTMLElement>;
  /**
   * List whose children are the elements of the entries, in the same order.
   * A group begins with its title, if it has one, and the element of its
   * options goes next.
   */
  listRef: RefObject<HTMLElement>;
  /**
   * Options and groups that the list shows.
   */
  entries: Entry[];
  /**
   * Number of the titles that the list shows.
   */
  titlesCount: number;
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
  element ? Array.from(element.children) : [];

/**
 * Returns the title of a group and the element of its options.
 */
const getGroupParts = (entry: Entry, element: Element | undefined) => {
  const children = getChildren(element);
  const hasTitle = entry.type === 'group' && entry.title !== null;

  return hasTitle
    ? { title: children[0], options: children[1] }
    : { title: undefined, options: children[0] };
};

/**
 * Scrolls the list to a title or an option with regard to the pinned titles.
 * The styles pin the titles themselves: the hook does not listen to the scroll.
 */
export const useGroupTitles = ({
  viewportRef,
  listRef,
  entries,
  titlesCount,
  stickyTitles,
}: UseGroupTitlesParams) => {
  const measure = useCallback(() => {
    const viewport = viewportRef.current;
    const list = listRef.current;

    if (!viewport || !list) {
      return null;
    }

    const elements = getChildren(list);
    const titled = entries.findIndex(
      (entry) => entry.type === 'group' && entry.title
    );
    const title =
      titled === -1
        ? undefined
        : getGroupParts(entries[titled], elements[titled]).title;

    return {
      viewport,
      elements,
      contentTop: viewport.getBoundingClientRect().top - viewport.scrollTop,
      layout: {
        stickyTitles,
        titleHeight: title?.getBoundingClientRect().height ?? 0,
        titlesCount,
      },
    };
  }, [viewportRef, listRef, entries, titlesCount, stickyTitles]);

  /**
   * A pinned title does not tell where its group starts: we count from
   * the options, which stay in the flow.
   */
  const scrollToTitle = useCallback(
    (titleIndex: number) => {
      const measured = measure();
      const position = entries.findIndex(
        (entry) =>
          entry.type === 'group' &&
          entry.title &&
          entry.titlesAbove === titleIndex + 1
      );

      if (!measured || position === -1) {
        return;
      }

      const { viewport, elements, contentTop, layout } = measured;
      const { options } = getGroupParts(entries[position], elements[position]);

      if (options) {
        viewport.scrollTop = getTitleScrollTop(
          layout,
          titleIndex + 1,
          options.getBoundingClientRect().top - contentTop
        );
      }
    },
    [measure, entries]
  );

  const scrollToOption = useCallback(
    (index: number) => {
      const measured = measure();
      const position = entries.findIndex((entry) =>
        entry.type === 'option'
          ? entry.index === index
          : index < entry.options[0].index + entry.options.length
      );

      if (!measured || position === -1) {
        return;
      }

      const { viewport, elements, contentTop, layout } = measured;
      const entry = entries[position];
      const option =
        entry.type === 'option'
          ? elements[position]
          : getChildren(getGroupParts(entry, elements[position]).options)[
              index - entry.options[0].index
            ];

      if (!option) {
        return;
      }

      const { top, height } = option.getBoundingClientRect();

      viewport.scrollTop = getOptionScrollTop(
        layout,
        { top: top - contentTop, height, titlesAbove: entry.titlesAbove },
        viewport.clientHeight
      );
    },
    [measure, entries]
  );

  return { scrollToTitle, scrollToOption };
};
