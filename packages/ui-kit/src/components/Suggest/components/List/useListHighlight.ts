import { type RefObject, useLayoutEffect, useRef } from 'react';

import { useLatestCallback } from '../../hooks/useLatestCallback';
import {
  getOptionId,
  type SuggestContextProps,
  type SuggestFieldState,
  useSuggestContext,
} from '../../Suggest.context';
import { LIST_DISPLAY_NAME } from '../../Suggest.parts';
import { type SuggestItem } from '../../Suggest.types';

interface ListHighlightOptions {
  /**
   * Element that scrolls the list.
   */
  viewportRef: RefObject<HTMLElement>;
  /**
   * Shown options.
   */
  items: SuggestItem[];
  /**
   * Flag, the shown options are not the ones of the previous render.
   */
  isChanged: boolean;
  /**
   * Position of the selected option; -1 – it is not shown.
   */
  selectedIndex: number;
  /**
   * Scrolls the list to an option.
   */
  scrollToOption: (index: number) => void;
}

/**
 * Keeps the highlight and the scroll of the list. A new query starts from
 * the first option, a portion of options changes neither.
 */
export const useListHighlight = (options: ListHighlightOptions) => {
  const { viewportRef, items, isChanged, selectedIndex, scrollToOption } =
    options;

  const {
    field: { isShown, isWaiting, query, filter },
    isLoading,
    activeIndex,
    setActiveIndex,
    list,
    listId,
  } = useSuggestContext(LIST_DISPLAY_NAME);

  /**
   * Returns the option that stays in place, with its top edge: the highlighted
   * one or, when it is out of view, the first one in view.
   */
  const findAnchor = () => {
    const viewport = viewportRef.current;

    if (!viewport) {
      return null;
    }

    const { top, bottom } = viewport.getBoundingClientRect();

    const isInView = (element: Element) => {
      const rect = element.getBoundingClientRect();

      return rect.bottom > top && rect.top < bottom;
    };

    const active = viewport.ownerDocument.getElementById(
      getOptionId(listId, activeIndex)
    );
    const element =
      active && isInView(active)
        ? active
        : Array.from(viewport.querySelectorAll('[role="option"]')).find(
            isInView
          );

    return element
      ? { element, top: element.getBoundingClientRect().top }
      : null;
  };

  /**
   * We measure during the render: in the effects the new options are already
   * on the page.
   */
  const anchor = isShown && isChanged ? findAnchor() : null;

  /**
   * Flag, the query has changed and the options have not: the next ones are
   * the answer to it.
   */
  const isAnswerPendingRef = useRef(false);

  const reset = useLatestCallback(() => {
    const index = query ? 0 : Math.max(selectedIndex, 0);

    setActiveIndex(index);

    if (index > 0) {
      scrollToOption(index);
    } else if (viewportRef.current) {
      viewportRef.current.scrollTop = 0;
    }
  });

  const keepPlace = useLatestCallback(() => {
    const active = list.items[activeIndex];
    const index = items.findIndex(({ value }) => value === active?.value);

    if (index !== -1) {
      setActiveIndex(index);
    }

    if (viewportRef.current && anchor?.element.isConnected) {
      viewportRef.current.scrollTop +=
        anchor.element.getBoundingClientRect().top - anchor.top;
    }
  });

  /**
   * State that the highlight was set for; null – the list was closed.
   */
  const shownRef = useRef<Pick<
    SuggestFieldState & SuggestContextProps,
    'query' | 'isWaiting' | 'isLoading'
  > | null>(null);

  useLayoutEffect(() => {
    const previous = shownRef.current;

    shownRef.current = isShown ? { query, isWaiting, isLoading } : null;

    if (!isShown) {
      return;
    }

    const isNewQuery = previous?.query !== query;
    const isAnswer = isChanged && isAnswerPendingRef.current;

    if (isNewQuery || isAnswer || previous.isWaiting !== isWaiting) {
      reset();
    } else if (isChanged) {
      keepPlace();
    }

    if (isNewQuery) {
      isAnswerPendingRef.current =
        previous !== null && filter === null && !isChanged;
    } else if (isChanged || (previous.isLoading && !isLoading)) {
      isAnswerPendingRef.current = false;
    }
  }, [
    isShown,
    isWaiting,
    isLoading,
    query,
    filter,
    items,
    isChanged,
    reset,
    keepPlace,
  ]);

  /**
   * The options that come after a request for a portion continue the shown ones.
   */
  const expectPortion = useLatestCallback(() => {
    isAnswerPendingRef.current = false;
  });

  return { expectPortion };
};
