import { type RefObject, useEffect, useRef } from 'react';

import { useLatestCallback } from '../../hooks/useLatestCallback';
import { useSuggestContext } from '../../Suggest.context';
import { LIST_DISPLAY_NAME } from '../../Suggest.parts';

interface LoadMoreOptions {
  /**
   * Element that scrolls the list.
   */
  viewportRef: RefObject<HTMLElement>;
  /**
   * Flag, the list shows options and no portion is loading.
   */
  isEnabled: boolean;
  /**
   * Number of the options, with the ones that do not match.
   */
  count: number;
  /**
   * Callback on the end of the options.
   */
  onLoadMore?: () => void;
}

/**
 * Longest distance to the end of the scroll that counts as the end, in px:
 * the browser rounds the sizes and not the scroll.
 */
const END_DISTANCE = 1;

/**
 * Asks for the next portion once for each number of options. Returns the check
 * for the scroll.
 */
export const useLoadMore = (options: LoadMoreOptions) => {
  const { viewportRef, isEnabled, count, onLoadMore } = options;

  const { field, latestFieldRef } = useSuggestContext(LIST_DISPLAY_NAME);
  const { isShown, isWaiting, query } = field;

  /**
   * Number of options that a portion was asked for; null – none was.
   */
  const askedCountRef = useRef<number | null>(null);

  useEffect(() => {
    askedCountRef.current = null;
  }, [isShown, isWaiting, query]);

  const check = useLatestCallback(() => {
    const viewport = viewportRef.current;

    if (
      !onLoadMore ||
      !viewport ||
      !isEnabled ||
      !isShown ||
      isWaiting ||
      latestFieldRef.current !== field ||
      askedCountRef.current === count
    ) {
      return;
    }

    const { scrollHeight, scrollTop, clientHeight } = viewport;

    if (scrollHeight - scrollTop - clientHeight <= END_DISTANCE) {
      askedCountRef.current = count;
      onLoadMore();
    }
  });

  /**
   * New options or a gone `Suggest.LoadingMore` can leave the end in view.
   */
  useEffect(() => {
    check();
  });

  return check;
};
