import React, {
  forwardRef,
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

import { ScrollArea } from '@ui-kit/components/ScrollArea';
import { DropdownListScrollAreaTheme } from '@ui-kit/components/DropdownList/DropdownList.theme';

import { KeyboardKey } from '@ui-kit/lib/keyboard';

import { mergeRefs } from '@ui-kit/lib/utils';

import { noop } from '@ui-kit/utils';

import { useSelectContext } from '../../Select.context';

import { useContentPart } from '../Content/hooks/useContentPart/useContentPart';

import { OPTIONS_DISPLAY_NAME } from '../../Select.parts';

import { SelectItem } from '../../Select.types';
import { isComposingKey } from '../../utils/isComposingKey';
import { isOption, type OptionElement } from '../../utils/isOption';

import {
  getOptionId,
  SelectSearchStateContext,
  SelectStatusContext,
} from '../Content/Content.context';

import { EmptyValueItem } from '../Item';
import { ItemSlotContext } from '../Item/Item.context';

import { SelectOptionsProvider } from './OptionList.context';
import { OptionListProps } from './OptionList.props';

import s from './OptionList.module.css';

type L = HTMLUListElement;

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
  } = useContentPart(OPTIONS_DISPLAY_NAME);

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
  const listQuery = searchState?.listQuery ?? '';

  /**
   * The check is created once per change of the query and the filter:
   * the consumer prepares layouts and transliteration for a query, not for
   * each option.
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
    loadCount,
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
      loadCount: shown.filter((child) => child.type !== EmptyValueItem).length,
    };
  }, [children, hasQuery, isHidden, matches]);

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

  /**
   * A value that is gone from the children highlights nothing:
   * without an index the hook would highlight the first option.
   * With a query the highlight is the one of the Select: the query
   * moves it to the first found option, not to the value.
   */
  const navigationIndex =
    value && !query ? (itemsMap.get(value.value) ?? -1) : hoveredIndex;

  const navigationIndexRef = useRef(navigationIndex);

  /**
   * Gives the Select the index of the value when it changes without
   * a query, e.g. the value comes with the answer of a server: the hook
   * takes a new index only for itself, so Enter would select another
   * option than the highlighted one.
   */
  useLayoutEffect(() => {
    if (navigationIndexRef.current === navigationIndex) {
      return;
    }

    navigationIndexRef.current = navigationIndex;

    if (navigationIndex !== hoveredIndex) {
      onHoveredIndexChange(navigationIndex);
    }
  }, [navigationIndex, hoveredIndex, onHoveredIndexChange]);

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
    hoveredIndex: navigationIndex,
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
    registerNavigation(isHidden ? null : handleKeyDown);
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

    return () => setOptionsCount(null);
  }, [options.length, setOptionsCount]);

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

  /**
   * Number of the options when `onLoadMore` was called last; null – it was
   * not called since the options rendered.
   */
  const loadedCountRef = useRef<number | null>(null);

  /**
   * Calls `onLoadMore` once for each number of the options without
   * `Select.EmptyValueItem`, when the end
   * of the scroll area is in view: a list that fits into the area is
   * at its end too. A rounded scroll position may stop short of the end
   * by a pixel.
   */
  const handleLoadMore = () => {
    const viewport = viewportRef.current;
    const count = loadCount;

    if (
      !onLoadMore ||
      !viewport ||
      loadingMoreCountRef.current > 0 ||
      areOptionsHidden() ||
      loadedCountRef.current === count ||
      viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight > 1
    ) {
      return;
    }

    loadedCountRef.current = count;
    onLoadMore();
  };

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

  const listQueryRef = useRef(listQuery);

  /**
   * Options and query of the previous render, for the highlight to follow
   * its option. `isAnswerPending` – the query changed and the options did
   * not: the next options are the answer of a server to the query.
   */
  const shownRef = useRef({ items, listQuery, isAnswerPending: false });

  /**
   * Keeps the highlight on its option when the options before it change
   * with the same query, e.g. a key hides `Select.EmptyValueItem`:
   * the highlight is an index, so it would move to the next option.
   * A highlight that follows the value is set by its index instead.
   * The answer of a server to a new query keeps the highlight on its first
   * option: it does not continue the previous options.
   */
  useLayoutEffect(() => {
    const previous = shownRef.current;
    const isItemsChanged = previous.items !== items;
    const isQueryChanged = previous.listQuery !== listQuery;

    shownRef.current = {
      items,
      listQuery,
      isAnswerPending: isQueryChanged
        ? !isItemsChanged
        : previous.isAnswerPending && !isItemsChanged,
    };

    if (
      !isItemsChanged ||
      isQueryChanged ||
      previous.isAnswerPending ||
      navigationIndex !== hoveredIndex
    ) {
      return;
    }

    const highlighted = previous.items[hoveredIndex];
    const index = highlighted ? itemsMap.get(highlighted.value) : undefined;

    if (index !== undefined && index !== hoveredIndex) {
      onHoveredIndexChange(index);
    }
  }, [
    items,
    itemsMap,
    listQuery,
    navigationIndex,
    hoveredIndex,
    onHoveredIndexChange,
  ]);

  const hasSearchRef = useRef(searchState !== null);

  /**
   * Flag, the highlight of a new query waits for the options: they are
   * hidden while `Select.Loading` is shown or `Select.Error` is mounted.
   */
  const isHighlightPendingRef = useRef(false);

  const wasHiddenRef = useRef(isHidden);

  /**
   * A new query highlights the first found option, an empty one the value,
   * as on open. It runs before the browser paints, so Enter right after
   * a key in the search field selects from the new options.
   * Under `Select.Loading` the highlight waits for the options of
   * the answer: the navigation has no list to highlight in.
   *
   * Options that show again for the same query start from the top of the
   * scroll area. We scroll to the highlighted one: Enter would select
   * an option out of view.
   *
   * The options of a new query are a new list for `onLoadMore` too. The query
   * of a field that has just mounted is not: the field registers it after
   * the options rendered, and the options stay the same.
   */
  useLayoutEffect(() => {
    const hadSearch = hasSearchRef.current;
    const wasHidden = wasHiddenRef.current;

    hasSearchRef.current = searchState !== null;
    wasHiddenRef.current = isHidden;

    if (listQueryRef.current !== listQuery) {
      listQueryRef.current = listQuery;
      isHighlightPendingRef.current = true;

      if (hadSearch) {
        loadedCountRef.current = null;
      }
    }

    if (isHidden) {
      return;
    }

    if (!isHighlightPendingRef.current) {
      if (wasHidden) {
        updateListPosition(navigationIndex);
      }

      return;
    }

    isHighlightPendingRef.current = false;

    const valueIndex = value ? itemsMap.get(value.value) : undefined;

    updateListPosition(listQuery || valueIndex === undefined ? 0 : valueIndex);
  });

  const optionElements = useMemo(
    () =>
      options.map((option, index) => (
        <ItemSlotContext.Provider
          key={option.key}
          value={{ index, id: isListbox ? getOptionId(listId, index) : null }}
        >
          {option}
        </ItemSlotContext.Provider>
      )),
    [options, isListbox, listId]
  );

  /**
   * A press on the scrollbar or on the empty part of the scroll area keeps the
   * focus in the field or the list: they are not parts to type into.
   */
  useEffect(() => {
    const viewport = viewportRef.current;
    /**
     * Relies on Radix ScrollArea placing the scrollbar and the viewport in one
     * root: if an upgrade moves the scrollbar out, a press on it takes the focus.
     */
    const root = viewport?.parentElement;

    if (!viewport || !root) {
      return undefined;
    }

    const handleMouseDown = (event: MouseEvent) => {
      const { target } = event;

      if (
        target === viewport ||
        !(target instanceof Node && viewport.contains(target))
      ) {
        event.preventDefault();
      }
    };

    root.addEventListener('mousedown', handleMouseDown);

    return () => root.removeEventListener('mousedown', handleMouseDown);
  }, [isHidden]);

  if (isHidden) {
    return null;
  }

  return (
    <ScrollArea
      ref={viewportRef}
      theme={DropdownListScrollAreaTheme}
      className={s.scroll_area}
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
    </ScrollArea>
  );
});

OptionList.displayName = OPTIONS_DISPLAY_NAME;
