import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Pause after the last change of a non-empty query before Select applies it,
 * in milliseconds.
 */
export const SEARCH_DELAY = 150;

interface UseAppliedQueryOptions {
  /**
   * Whether this field supplies the query for the visible options.
   */
  isActive?: boolean;
  /**
   * Current query of the field.
   */
  query: string;
  /**
   * Callback with the trimmed query when it is applied.
   */
  onSearch?: (query: string) => void;
}

/**
 * Applies the query of `Select.Search`: a non-empty one 150 ms after the last
 * change, an empty one at once. `applyPending` applies a pending query without
 * the pause, `reset` applies the empty query when the list closes.
 */
export const useAppliedQuery = ({
  query,
  onSearch,
  isActive = true,
}: UseAppliedQueryOptions) => {
  const [appliedQuery, setAppliedQuery] = useState(() => query.trim());

  const appliedQueryRef = useRef(appliedQuery);
  const queryRef = useRef(query);
  const onSearchRef = useRef(onSearch);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    onSearchRef.current = onSearch;
  }, [onSearch]);

  const cancelPending = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const apply = useCallback(
    (nextQuery: string) => {
      const clearedPendingQuery = nextQuery === '' && timerRef.current !== null;

      cancelPending();

      if (nextQuery === appliedQueryRef.current && !clearedPendingQuery) {
        return;
      }

      appliedQueryRef.current = nextQuery;
      setAppliedQuery(nextQuery);
      onSearchRef.current?.(nextQuery);
    },
    [cancelPending]
  );

  useEffect(() => {
    queryRef.current = query;

    if (!isActive) {
      cancelPending();

      return;
    }

    const trimmedQuery = query.trim();

    if (!trimmedQuery || trimmedQuery === appliedQueryRef.current) {
      apply(trimmedQuery);

      return;
    }

    cancelPending();
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      apply(trimmedQuery);
    }, SEARCH_DELAY);
  }, [query, isActive, apply, cancelPending]);

  useEffect(() => cancelPending, [cancelPending]);

  /**
   * Applies a pending query without the pause. Returns whether there was one.
   */
  const applyPending = useCallback(() => {
    if (timerRef.current === null) {
      return false;
    }

    apply(queryRef.current.trim());

    return true;
  }, [apply]);

  /**
   * Applies the empty query. Calls `onSearch('')` when the field or the applied
   * query is not empty, even if the empty query is applied already: a query
   * the server has not got yet still has to be reset.
   */
  const reset = useCallback(() => {
    cancelPending();

    if (!queryRef.current.trim() && !appliedQueryRef.current) {
      return;
    }

    appliedQueryRef.current = '';
    setAppliedQuery('');
    onSearchRef.current?.('');
  }, [cancelPending]);

  return { appliedQuery, applyPending, reset };
};
