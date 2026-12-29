import { type RefObject, useCallback } from 'react';

import {
  getGroupScrollTop,
  getOptionScrollTop,
} from '@ui-kit/lib/optionGroups/groupTitlesLayout';

import { getOptionId } from '../../Suggest.context';

import { type ListEntry } from './collectList';
import { type SuggestStickyTitles } from './List.props';

interface ListScrollOptions {
  /**
   * Element that scrolls the list.
   */
  viewportRef: RefObject<HTMLElement>;
  /**
   * List whose children are the elements of the entries, in the same order.
   */
  optionsRef: RefObject<HTMLElement>;
  /**
   * Id of the list, which the ids of the options begin with.
   */
  listId: string;
  /**
   * Options and groups that the list shows.
   */
  entries: ListEntry[];
  /**
   * Number of the shown titles.
   */
  titlesCount: number;
  /**
   * Titles that stay in view.
   */
  stickyTitles: SuggestStickyTitles;
}

/**
 * Scrolls the list to a title or an option with regard to the pinned titles.
 * `useGroupTitles` does not fit here: it counts a title for each group, and
 * a group of `Suggest` can have none.
 */
export const useListScroll = (options: ListScrollOptions) => {
  const {
    viewportRef,
    optionsRef,
    listId,
    entries,
    titlesCount,
    stickyTitles,
  } = options;

  const measure = useCallback(() => {
    const viewport = viewportRef.current;
    const list = optionsRef.current;

    if (!viewport || !list) {
      return null;
    }

    const elements = Array.from(list.children);
    const position = entries.findIndex(({ title }) => title);
    const title = elements[position]?.firstElementChild;

    return {
      viewport,
      elements,
      contentTop: viewport.getBoundingClientRect().top - viewport.scrollTop,
      layout: {
        stickyTitles,
        titleHeight: title?.getBoundingClientRect().height ?? 0,
        groupsCount: titlesCount,
      },
    };
  }, [viewportRef, optionsRef, entries, titlesCount, stickyTitles]);

  /**
   * A pinned title does not tell where its group starts: we count from
   * the options, which stay in the flow.
   */
  const scrollToTitle = useCallback(
    (titleIndex: number) => {
      const measured = measure();
      const position = entries.findIndex(
        ({ title, titlesAbove }) => title && titlesAbove === titleIndex + 1
      );
      const groupOptions = measured?.elements[position]?.lastElementChild;

      if (measured && groupOptions) {
        const { viewport, contentTop, layout } = measured;

        viewport.scrollTop = getGroupScrollTop(
          layout,
          titleIndex,
          groupOptions.getBoundingClientRect().top - contentTop
        );
      }
    },
    [measure, entries]
  );

  const scrollToOption = useCallback(
    (index: number) => {
      const measured = measure();
      const entry = entries.find((item) =>
        item.type === 'option'
          ? item.index === index
          : index < item.options[0].index + item.options.length
      );
      const option = measured?.viewport.ownerDocument.getElementById(
        getOptionId(listId, index)
      );

      if (!measured || !entry || !option) {
        return;
      }

      const { viewport, contentTop, layout } = measured;
      const { top, height } = option.getBoundingClientRect();

      viewport.scrollTop = getOptionScrollTop(
        layout,
        { top: top - contentTop, height, group: entry.titlesAbove - 1 },
        viewport.clientHeight
      );
    },
    [measure, entries, listId]
  );

  return { scrollToTitle, scrollToOption };
};
