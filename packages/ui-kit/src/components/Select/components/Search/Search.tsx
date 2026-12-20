import React, {
  forwardRef,
  type KeyboardEvent,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react';
import { flushSync } from 'react-dom';
import cx from 'classnames';

import { Search, type SearchInputAriaProps } from '@ui-kit/components/Search';

import { useSearchQuery } from '@ui-kit/components/Search/useSearchQuery';

import { isTouchableDevice, mergeRefs } from '@ui-kit/lib/utils';

import { useSelectContext } from '../../Select.context';

import { SEARCH_DISPLAY_NAME } from '../../Select.parts';

import { type SelectFilter } from '../../Select.types';

import { createDefaultFilter } from '../../utils/createDefaultFilter/createDefaultFilter';

import { isComposingKey } from '../../utils/isComposingKey';

import {
  getOptionId,
  SelectStatusContext,
  useSelectListContext,
} from '../Content/Content.context';

import { useContentPart } from '../Content/hooks/useContentPart/useContentPart';

import { useAppliedQuery } from './hooks/useAppliedQuery/useAppliedQuery';

import { type SelectSearchProps } from './Search.props';

import s from './SelectSearch.module.css';

type D = HTMLDivElement;

/**
 * Keys that apply a pending query and then go to the options.
 */
const NAVIGATION_KEYS = ['ArrowUp', 'ArrowDown', 'Enter'];

export const SelectSearch = forwardRef<D, SelectSearchProps>((props, ref) => {
  const {
    value,
    onChange,
    filter = createDefaultFilter,
    onSearch,
    onKeyDown,
    className,
    ...rest
  } = props;

  const { hoveredIndex } = useSelectContext(SEARCH_DISPLAY_NAME);

  useContentPart(SEARCH_DISPLAY_NAME);

  const {
    onKeyDown: navigate,
    setSearchState,
    registerSearch,
    searchOwner,
    listId,
  } = useSelectListContext(SEARCH_DISPLAY_NAME);

  const { current: field } = useRef({});

  useLayoutEffect(() => registerSearch(field), [registerSearch, field]);

  /**
   * Of several fields in one list box the last mounted one is shown: the
   * others keep their state but render nothing and leave the query alone.
   */
  const isShown = searchOwner === null || searchOwner === field;

  const { isLoading, isError, optionsCount } = useContext(SelectStatusContext);

  /**
   * The field points to the listbox only while it is rendered:
   * `Select.Loading` and `Select.Error` hide it. With no option found
   * the listbox stays, empty.
   */
  const isListShown = optionsCount !== null && !isLoading && !isError;

  const shownCount = isListShown ? (optionsCount ?? 0) : 0;

  const inputAriaProps: SearchInputAriaProps = {
    'role': 'combobox',
    'aria-expanded': isListShown,
    'aria-autocomplete': 'list',
    'aria-controls': isListShown ? listId : undefined,
    'aria-activedescendant':
      hoveredIndex >= 0 && hoveredIndex < shownCount
        ? getOptionId(listId, hoveredIndex)
        : undefined,
  };

  const { query, changeQuery: handleChange } = useSearchQuery(
    {
      value,
      onChange,
    },
    'value' in props
  );

  const inputRef = useRef<HTMLInputElement>(null);
  const isAttached = useRef(false);
  const refs = useMemo(
    () =>
      mergeRefs<D>((node) => {
        isAttached.current = node !== null;
      }, ref),
    [ref]
  );

  const { appliedQuery, applyPending, reset } = useAppliedQuery({
    query,
    onSearch,
    isActive: isShown,
  });

  const filterRef = useRef(filter);

  filterRef.current = filter;

  /**
   * Calls the `filter` of the last render. The options create their check
   * once per query, so a new function on each render of the consumer
   * creates no check for the same query.
   */
  const callFilter = useCallback<SelectFilter>((checkedQuery) => {
    const currentFilter = filterRef.current;

    return currentFilter ? currentFilter(checkedQuery) : () => true;
  }, []);

  const isFiltered = filter !== null;

  /**
   * Sets the query again when the shown field changes: the field that stops
   * being shown clears it on the way out.
   */
  useLayoutEffect(() => {
    if (isShown) {
      setSearchState({
        query: appliedQuery,
        filter: isFiltered ? callFilter : null,
      });
    }
  }, [
    isShown,
    searchOwner,
    appliedQuery,
    isFiltered,
    callFilter,
    setSearchState,
  ]);

  useLayoutEffect(() => {
    if (!isShown) {
      return undefined;
    }

    return () => {
      setSearchState(null);
    };
  }, [isShown, setSearchState]);

  const isMountedRef = useRef(false);

  /**
   * The list box renders its parts only while open, so the field mounts on
   * open and takes the focus. A field shown in place of another takes
   * the focus only from the input of the other, which leaves the page with
   * it: an already focused control keeps focus. On a touch device the field
   * does not take the focus: the on-screen keyboard would cover the list,
   * and the options take the focus instead.
   */
  useLayoutEffect(() => {
    const isMount = !isMountedRef.current;

    isMountedRef.current = true;

    if (!isShown || isTouchableDevice()) {
      return;
    }

    if (isMount || document.activeElement === document.body) {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [isShown]);

  const closeState = useRef({ query, onChange, isShown });

  useEffect(() => {
    closeState.current = { query, onChange, isShown };
  });

  /**
   * React 18 keeps the DOM ref attached during StrictMode's effect replay.
   */
  useEffect(() => {
    return () => {
      const fieldState = closeState.current;

      if (isAttached.current || !fieldState.isShown) {
        return;
      }

      if (fieldState.query) {
        fieldState.onChange?.('');
      }

      reset();
    };
  }, [reset]);

  /**
   * The arrows and Enter apply a pending query first. `flushSync` renders
   * the options of the query before the key goes to them, so Enter selects
   * a found option, not one of the previous list. With `filter={null}`
   * the options of the query come later: the key that applied it does
   * nothing more.
   */
  const handleKeyDown = (event: KeyboardEvent<D>) => {
    onKeyDown?.(event);

    if (
      event.defaultPrevented ||
      event.target !== inputRef.current ||
      isComposingKey(event) ||
      !NAVIGATION_KEYS.includes(event.key)
    ) {
      return;
    }

    let isApplied = false;

    flushSync(() => {
      isApplied = applyPending();
    });

    if (isApplied && filter === null) {
      event.preventDefault();

      return;
    }

    navigate(event);
  };

  if (!isShown) {
    return null;
  }

  return (
    <Search
      {...rest}
      ref={refs}
      className={cx(s.select_search, className)}
      value={query}
      onChange={handleChange}
      inputRef={inputRef}
      inputAriaProps={inputAriaProps}
      onKeyDown={handleKeyDown}
    />
  );
});

SelectSearch.displayName = SEARCH_DISPLAY_NAME;
