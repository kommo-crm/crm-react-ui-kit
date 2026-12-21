import React, {
  forwardRef,
  type ReactElement,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react';
import cx from 'classnames';

import { useKeyboardListNavigation } from '@kommo-crm/react-hooks';

import { CustomScrollClassName } from '@ui-kit/stylesheets/utils/BaseClasses';

import { KeyboardKey } from '@ui-kit/lib/keyboard';

import { mergeRefs } from '@ui-kit/lib/utils';

import { noop } from '@ui-kit/utils';

import { useSelectContext } from '../../Select.context';

import { useContentPart } from '../Content/hooks/useContentPart/useContentPart';

import { OPTIONS_DISPLAY_NAME } from '../../Select.parts';

import { SelectItem } from '../../Select.types';
import { isComposingKey } from '../../utils/isComposingKey';

import {
  getOptionId,
  SelectSearchStateContext,
  SelectStatusContext,
  useSelectListContext,
} from '../Content/Content.context';

import { EmptyValueItem } from '../Item';
import { ItemIdContext, ItemIndexContext } from '../Item/Item.context';

import { SelectOptionsProvider } from './OptionList.context';
import { OptionListProps } from './OptionList.props';

import s from './OptionList.module.css';

type L = HTMLUListElement;

type OptionElement = ReactElement<{ item: SelectItem }>;

/**
 * Checks whether a child is an option: an element with the prop `item`,
 * e.g. `Select.Item` or a wrapper that takes `item`.
 */
const isOption = (child: ReactNode): child is OptionElement => {
  return (
    React.isValidElement<{ item?: SelectItem }>(child) &&
    child.props.item !== undefined
  );
};

export const OptionList = forwardRef<L, OptionListProps>((props, ref) => {
  const { children, className, id, onLoadMore, ...rest } = props;

  const {
    isOpened,
    onOpen,
    onHoveredIndexChange,
    onChange = noop,
    hoveredIndex,
    value,
  } = useSelectContext(OPTIONS_DISPLAY_NAME);

  const {
    listRef,
    optionsRef,
    listId,
    setOptionsId,
    registerNavigation,
    setOptionsCount,
    areOptionsHidden,
  } = useSelectListContext(OPTIONS_DISPLAY_NAME);

  useLayoutEffect(() => {
    setOptionsId(id);

    return () => setOptionsId(undefined);
  }, [id, setOptionsId]);

  const viewportRef = useRef<HTMLDivElement>(null);
  const refs = useMemo(
    () => mergeRefs(listRef, optionsRef, ref),
    [listRef, optionsRef, ref]
  );
  const searchState = useContext(SelectSearchStateContext);

  /**
   * With a search field the options are a listbox: the focus stays
   * in the field, which points to the highlighted option. Without it
   * the options keep the roles of a plain list and take the focus.
   */
  const isListbox = searchState !== null;

  const { isLoading, isError } = useContext(SelectStatusContext);

  /**
   * `Select.Loading` and `Select.Error` take the place of the options,
   * so the keys find no options in the shared scroll area.
   */
  const isHidden = isLoading || isError;

  const query = searchState?.query ?? '';
  const hasQuery = Boolean(query);
  const filter = searchState?.filter ?? null;

  /**
   * The filter is created once per query: the consumer prepares layouts
   * and transliteration for a query, not for each option.
   */
  const matches = useMemo(() => {
    return query && filter ? filter(query) : null;
  }, [query, filter]);

  /**
   * The index of an option is its position among the shown options:
   * the navigation finds an option by `li:nth-child`. Children that are
   * not options render after the `ul`.
   */
  const {
    options,
    rest: restChildren,
    items,
    itemsMap,
  } = useMemo(() => {
    const map = new Map<SelectItem['value'], number>();
    const shown: OptionElement[] = [];
    const others: ReactNode[] = [];

    React.Children.toArray(isHidden ? null : children).forEach((child) => {
      if (!isOption(child)) {
        others.push(child);
      } else if (
        !(hasQuery && child.type === EmptyValueItem) &&
        (!matches || matches(child.props.item))
      ) {
        map.set(child.props.item.value, shown.length);
        shown.push(child);
      }
    });

    return {
      options: shown,
      rest: others,
      items: shown.map((child) => ({ ...child.props.item })),
      itemsMap: map,
    };
  }, [children, hasQuery, isHidden, matches]);

  useContentPart(OPTIONS_DISPLAY_NAME);

  const handleHoveredIndexChange = (index: number) => {
    const viewport = viewportRef.current;
    const option = listRef.current?.children[index];

    if (viewport && option instanceof HTMLElement) {
      const offset =
        option.getBoundingClientRect().top -
        viewport.getBoundingClientRect().top;

      viewport.scrollTop +=
        offset - (viewport.clientHeight - option.offsetHeight) / 2;
    }

    onHoveredIndexChange(index);
  };

  /**
   * Enter without a highlighted option asks to open the list, which
   * is open already: the Select is told only of a change.
   */
  const handleListToggle = useCallback(
    (toggle: boolean) => {
      if (toggle !== isOpened) {
        onOpen(toggle);
      }
    },
    [onOpen, isOpened]
  );

  const handleItemSelect = useCallback(
    (index: number) => {
      onChange(items[index]);
    },
    [onChange, items]
  );

  const {
    onKeyDown: navigate,
    updateListPosition,
    currentHoveredIndex,
  } = useKeyboardListNavigation({
    itemsLength: items.length,
    onSelect: handleItemSelect,
    onToggle: handleListToggle,
    isOpened,
    /**
     * Look up options only in this list.
     */
    listRef,
    /**
     * A value that is gone from the children highlights nothing:
     * without an index the hook would highlight the first option.
     * With a query the highlight is the one of the Select: the query
     * moves it to the first found option, not to the value.
     */
    hoveredIndex:
      value && !query ? (itemsMap.get(value.value) ?? -1) : hoveredIndex,
    onHoveredIndexChange: handleHoveredIndexChange,
  });

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (isComposingKey(event)) {
      return;
    }

    if (event.key === KeyboardKey.ENTER) {
      event.preventDefault();

      if (items[currentHoveredIndex]) {
        handleItemSelect(currentHoveredIndex);
      }

      return;
    }

    navigate(event);
  };

  /**
   * Sets the navigation of this render before the browser paints,
   * so the other parts of the box never call a stale one. Hidden options
   * have none: the options that show again take the focus as after loading,
   * unless the content of the box holds it.
   */
  useLayoutEffect(() => {
    registerNavigation(
      isHidden
        ? null
        : { onKeyDown: handleKeyDown, highlightOption: updateListPosition }
    );
  });

  useLayoutEffect(() => {
    return () => {
      registerNavigation(null);
    };
  }, [registerNavigation]);

  /**
   * `Select.Empty` shows its row when no option is shown.
   */
  useLayoutEffect(() => {
    setOptionsCount(options.length);
  }, [options.length, setOptionsCount]);

  useLayoutEffect(() => {
    return () => {
      setOptionsCount(null);
    };
  }, [setOptionsCount]);

  /**
   * Number of the mounted `Select.LoadingMore`. A ref, not a state:
   * a row that mounts with the options registers before the effects
   * of their render check the end.
   */
  const loadingMoreCountRef = useRef(0);

  const registerLoadingMore = useCallback(() => {
    loadingMoreCountRef.current += 1;

    return () => {
      loadingMoreCountRef.current -= 1;
    };
  }, []);

  const loadMoreRef = useRef({ onLoadMore, count: 0 });

  loadMoreRef.current = { onLoadMore, count: items.length };

  /**
   * Number of the options when `onLoadMore` was called last; null – it was
   * not called since the options rendered.
   */
  const loadedCountRef = useRef<number | null>(null);

  /**
   * Calls `onLoadMore` once for each number of the options, when the end
   * of the scroll area is in view: a list that fits into the area is
   * at its end too. A rounded scroll position may stop short of the end
   * by a pixel.
   */
  const handleLoadMore = useCallback(() => {
    const viewport = viewportRef.current;
    const { onLoadMore: loadMore, count } = loadMoreRef.current;

    if (
      !loadMore ||
      !viewport ||
      loadingMoreCountRef.current > 0 ||
      areOptionsHidden() ||
      loadedCountRef.current === count ||
      viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight > 1
    ) {
      return;
    }

    loadedCountRef.current = count;
    loadMore();
  }, [areOptionsHidden]);

  /**
   * Checks the end after every render: new options, a gone
   * `Select.LoadingMore` and shown options can leave it in view.
   */
  useEffect(() => {
    handleLoadMore();
  });

  /**
   * Options that show again after `Select.Loading` or `Select.Error` are
   * a new list: `onLoadMore` is called for it even with the same number
   * of options.
   */
  useEffect(() => {
    if (isHidden) {
      loadedCountRef.current = null;
    }
  }, [isHidden]);

  const appliedQueryRef = useRef(query);

  const hasSearchRef = useRef(searchState !== null);

  /**
   * Flag, the highlight of a new query waits for the options: they are
   * hidden while `Select.Loading` or `Select.Error` is mounted.
   */
  const isHighlightPendingRef = useRef(false);

  /**
   * A new query highlights the first found option, an empty one the value,
   * as on open. It runs before the browser paints, so Enter after
   * `flushSync` in the search field selects from the new options.
   * Under `Select.Loading` the highlight waits for the options of
   * the answer: the navigation has no list to highlight in.
   *
   * The options of a new query are a new list for `onLoadMore` too. The query
   * of a field that has just mounted is not: the field registers it after
   * the options rendered, and the options stay the same.
   */
  useLayoutEffect(() => {
    const hadSearch = hasSearchRef.current;

    hasSearchRef.current = searchState !== null;

    if (appliedQueryRef.current !== query) {
      appliedQueryRef.current = query;
      isHighlightPendingRef.current = true;

      if (hadSearch) {
        loadedCountRef.current = null;
      }
    }

    if (!isHighlightPendingRef.current || isHidden) {
      return;
    }

    isHighlightPendingRef.current = false;

    const valueIndex = value ? itemsMap.get(value.value) : undefined;

    updateListPosition(query || valueIndex === undefined ? 0 : valueIndex);
  });

  const optionElements = useMemo(
    () =>
      options.map((option, index) => (
        <ItemIndexContext.Provider key={option.key} value={index}>
          <ItemIdContext.Provider
            value={isListbox ? getOptionId(listId, index) : null}
          >
            {option}
          </ItemIdContext.Provider>
        </ItemIndexContext.Provider>
      )),
    [options, isListbox, listId]
  );

  if (isHidden) {
    return null;
  }

  return (
    <div
      ref={viewportRef}
      className={cx(s.viewport, CustomScrollClassName)}
      tabIndex={-1}
      onScroll={handleLoadMore}
    >
      <ul
        {...rest}
        ref={refs}
        className={cx(s.list, className)}
        id={isListbox ? listId : id}
        role={isListbox ? 'listbox' : 'list'}
        tabIndex={isListbox ? -1 : 0}
      >
        {optionElements}
      </ul>
      <SelectOptionsProvider registerLoadingMore={registerLoadingMore}>
        {restChildren}
      </SelectOptionsProvider>
    </div>
  );
});

OptionList.displayName = OPTIONS_DISPLAY_NAME;
