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

import { ScrollArea } from '@ui-kit/components/ScrollArea';
import { DropdownListScrollAreaTheme } from '@ui-kit/components/DropdownList/DropdownList.theme';

import { KeyboardKey } from '@ui-kit/lib/keyboard';

import {
  collectOptionGroups,
  type IndexedOption,
  useGroupTitles,
  useTitleClick,
} from '@ui-kit/lib/optionGroups';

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

import { SelectGroup, type SelectGroupProps } from '../Group';
import { GroupSlotContext } from '../Group/Group.context';
import { placeGroupTitles } from '../Group/utils/placeGroupTitles';

import { EmptyValueItem } from '../Item';
import { ItemSlotContext } from '../Item/Item.context';

import { SelectOptionsProvider } from './OptionList.context';
import { OptionListProps } from './OptionList.props';

import s from './OptionList.module.css';

type L = HTMLUListElement;

const isGroup = (child: ReactNode): child is ReactElement<SelectGroupProps> =>
  React.isValidElement(child) && child.type === SelectGroup;

export const OptionList = forwardRef<L, OptionListProps>((props, ref) => {
  const {
    children,
    className,
    id,
    onLoadMore,
    stickyTitles = 'single',
    ...rest
  } = props;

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
   * The index of an option is its position among the shown options, through
   * the groups. Children that are neither options nor groups render after
   * the `ul`.
   */
  const {
    entries,
    rest: restChildren,
    hasGroups,
    items,
    itemsMap,
    loadCount,
  } = useMemo(() => {
    const { options, ...collected } = collectOptionGroups({
      children,
      isOption,
      isGroup,
      isShown: (option: OptionElement) =>
        !isHidden &&
        !(hasQuery && option.type === EmptyValueItem) &&
        (!matches || matches(option.props.item)),
    });

    const indexes = new Map<SelectItem['value'], number>();

    /**
     * Groups can repeat a value: the list goes to its first option.
     */
    options.forEach(({ props: { item } }, index) => {
      if (!collected.hasGroups || !indexes.has(item.value)) {
        indexes.set(item.value, index);
      }
    });

    return {
      ...collected,
      items: options.map((option) => ({ ...option.props.item })),
      itemsMap: indexes,
      loadCount: options.filter(({ type }) => type !== EmptyValueItem).length,
    };
  }, [children, hasQuery, isHidden, matches]);

  const { groups, titlesCount, titleHeight } = useMemo(
    () => placeGroupTitles(entries),
    [entries]
  );

  const { scrollToGroup, scrollToOption } = useGroupTitles({
    viewportRef,
    listRef,
    entries,
    stickyTitles,
  });

  /**
   * `useGroupTitles` counts a title for each group. In a stack the groups
   * without a title take no place, so the list scrolls further by their number.
   */
  const scrollToTitle = useCallback(
    (index: number) => {
      const viewport = viewportRef.current;
      const position = entries.findIndex(
        (entry) => entry.type === 'group' && entry.index === index
      );
      const title = listRef.current?.children[position]?.firstElementChild;

      scrollToGroup(index);

      if (viewport && title && stickyTitles === 'stack') {
        const untitledCount = index - groups[index].titleIndex;

        viewport.scrollTop +=
          untitledCount * title.getBoundingClientRect().height;
      }
    },
    [entries, groups, listRef, scrollToGroup, stickyTitles]
  );

  const { handleTitleClick, handleMouseDownCapture, handleClickCapture } =
    useTitleClick({ viewportRef, scrollToGroup: scrollToTitle });

  const handleHoveredIndexChange = (index: number) => {
    if (hasGroups) {
      scrollToOption(index);
      onHoveredIndexChange(index);

      return;
    }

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
   * The navigation hook keeps the callback of its first render, where the list
   * can have other options: the ref gives it the one of the last render.
   */
  const handleHoveredIndexChangeRef = useRef(handleHoveredIndexChange);

  useLayoutEffect(() => {
    handleHoveredIndexChangeRef.current = handleHoveredIndexChange;
  });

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

  const valueIndex = value ? itemsMap.get(value.value) : undefined;

  /**
   * Flag, the last render has shown options: the highlight of the Select is
   * the index of one of them. False on open, after an empty list and after
   * `Select.Loading` or `Select.Error`.
   */
  const isHighlightSharedRef = useRef(false);

  /**
   * Index that the list has highlighted by itself after a new query, and with
   * groups after a change of the value or the options too; null – the highlight
   * has moved from it. With groups a moved highlight stays on its option.
   */
  const ownHighlightRef = useRef<number | null>(null);

  /**
   * Highlighted index of the last render: tells when the highlight moves.
   */
  const lastHoveredIndexRef = useRef(hoveredIndex);

  /**
   * A value that is gone from the children highlights nothing:
   * without an index the hook would highlight the first option.
   * With a query the highlight is the one of the Select: the query
   * moves it to the first found option, not to the value.
   *
   * Shown groups keep the highlight of the Select: a new portion can move
   * the value to another index, and the hook would take the highlight back
   * to it from the option of the user.
   */
  const navigationIndex =
    value && !query && !(hasGroups && isHighlightSharedRef.current)
      ? (valueIndex ?? -1)
      : hoveredIndex;

  const navigationIndexRef = useRef(navigationIndex);

  /**
   * Gives the Select the index of the value when it changes without
   * a query, e.g. the value comes with the answer of a server: the hook
   * takes a new index only for itself, so Enter would select another
   * option than the highlighted one. A list with groups highlights the value
   * by itself, with a scroll to it.
   */
  useLayoutEffect(() => {
    if (navigationIndexRef.current === navigationIndex) {
      return;
    }

    navigationIndexRef.current = navigationIndex;

    if (!hasGroups && navigationIndex !== hoveredIndex) {
      onHoveredIndexChange(navigationIndex);
    }
  }, [hasGroups, navigationIndex, hoveredIndex, onHoveredIndexChange]);

  const {
    onKeyDown: navigate,
    updateHoveredIndex,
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
    onHoveredIndexChange: (index) => handleHoveredIndexChangeRef.current(index),
  });

  /**
   * Highlights an option and scrolls to it. The hook finds an option by
   * `li:nth-child`, which does not count through the groups.
   */
  const highlightOption = (index: number) => {
    if (!hasGroups) {
      updateListPosition(index);
    } else if (index < items.length) {
      updateHoveredIndex(index);
    }
  };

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

    const isDown = event.code === KeyboardKey.ARROW_DOWN;

    if (hasGroups && (isDown || event.code === KeyboardKey.ARROW_UP)) {
      const lastIndex = items.length - 1;
      const next =
        currentHoveredIndex < lastIndex ? currentHoveredIndex + 1 : 0;
      const previous =
        currentHoveredIndex > 0
          ? Math.min(currentHoveredIndex - 1, lastIndex)
          : lastIndex;

      event.preventDefault();
      ownHighlightRef.current = null;
      highlightOption(isDown ? next : previous);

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
    setOptionsCount(items.length);

    return () => setOptionsCount(null);
  }, [items.length, setOptionsCount]);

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

  const hasSearchRef = useRef(searchState !== null);

  /**
   * Flag, the highlight of a new query waits for the options: they are
   * hidden while `Select.Loading` is shown or `Select.Error` is mounted.
   */
  const isHighlightPendingRef = useRef(false);

  const wasHiddenRef = useRef(isHidden);

  /**
   * Flag, the query has changed and the plain options have not: the next ones
   * are the answer of a server and do not continue the previous ones.
   */
  const isAnswerPendingRef = useRef(false);

  /**
   * Options that the highlighted index of the Select counts in.
   */
  const highlightedItemsRef = useRef<SelectItem[]>([]);

  const highlightedValueRef = useRef(value?.value);

  /**
   * Index that the list highlights by itself; undefined – it has none.
   */
  const ownIndex = listQuery ? 0 : value && (valueIndex ?? -1);

  /**
   * Returns the index of the highlighted option among the new options: it moves
   * when a portion adds others before it or a key hides
   * `Select.EmptyValueItem`. undefined – nothing was highlighted,
   * -1 – the option is gone.
   */
  const findHighlightedIndex = () => {
    const previous = highlightedItemsRef.current[hoveredIndex];

    if (!previous) {
      return undefined;
    }

    return items[hoveredIndex]?.value === previous.value
      ? hoveredIndex
      : (itemsMap.get(previous.value) ?? -1);
  };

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
    if (
      lastHoveredIndexRef.current !== hoveredIndex &&
      ownHighlightRef.current !== hoveredIndex
    ) {
      ownHighlightRef.current = null;
    }

    lastHoveredIndexRef.current = hoveredIndex;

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
      isHighlightSharedRef.current = false;

      return;
    }

    if (isHighlightPendingRef.current) {
      const index = hasGroups ? (ownIndex ?? 0) : Math.max(ownIndex ?? 0, 0);

      isHighlightPendingRef.current = false;
      isAnswerPendingRef.current = highlightedItemsRef.current === items;
      ownHighlightRef.current = index;
      highlightOption(index);
    } else if (
      hasGroups &&
      !listQuery &&
      ownIndex !== undefined &&
      highlightedValueRef.current !== value?.value &&
      highlightedItemsRef.current[hoveredIndex]?.value !== value?.value
    ) {
      /**
       * The consumer has changed the value of an open list. An option that
       * the user selects was highlighted before the options changed.
       */
      ownHighlightRef.current = ownIndex;
      highlightOption(ownIndex);
    } else if (!hasGroups && highlightedItemsRef.current !== items) {
      const index = findHighlightedIndex() ?? -1;

      /**
       * Options that show again keep the index of the highlight.
       * A highlight that follows the value is set by its index.
       */
      if (
        index !== -1 &&
        index !== hoveredIndex &&
        isHighlightSharedRef.current &&
        !isAnswerPendingRef.current &&
        navigationIndex === hoveredIndex
      ) {
        onHoveredIndexChange(index);
      }

      if (wasHidden) {
        updateListPosition(navigationIndex);
      }

      isAnswerPendingRef.current = false;
    } else if (highlightedItemsRef.current !== items) {
      const userIndex =
        ownHighlightRef.current === null ? findHighlightedIndex() : undefined;

      const isUserOptionGone = userIndex === -1;
      const nextIndex = isUserOptionGone
        ? (ownIndex ?? 0)
        : (userIndex ?? ownIndex ?? hoveredIndex);

      /**
       * Options that show for the first time or again scroll to it, as well as
       * the ones that replace the option of the user. A portion does not:
       * the user can be scrolling the list.
       */
      const highlight =
        isHighlightSharedRef.current && !isUserOptionGone
          ? onHoveredIndexChange
          : highlightOption;

      const isOwnHighlight =
        userIndex === undefined
          ? ownHighlightRef.current !== null
          : isUserOptionGone;

      ownHighlightRef.current = isOwnHighlight ? nextIndex : null;
      highlight(nextIndex);
    }

    highlightedItemsRef.current = items;
    highlightedValueRef.current = value?.value;
    isHighlightSharedRef.current = items.length > 0;
  });

  const optionElements = useMemo(() => {
    const renderOption = ({ option, index }: IndexedOption<OptionElement>) => (
      <ItemSlotContext.Provider
        key={option.key}
        value={{ index, id: isListbox ? getOptionId(listId, index) : null }}
      >
        {option}
      </ItemSlotContext.Provider>
    );

    return entries.map((entry) =>
      entry.type === 'option' ? (
        renderOption(entry)
      ) : (
        <GroupSlotContext.Provider
          key={entry.group.key}
          value={{
            ...groups[entry.index],
            index: entry.index,
            titlesCount,
            titleHeight,
            options: entry.options.map(renderOption),
            isListbox,
            stickyTitles,
            onTitleClick: handleTitleClick,
          }}
        >
          {entry.group}
        </GroupSlotContext.Provider>
      )
    );
  }, [
    entries,
    groups,
    titlesCount,
    titleHeight,
    isListbox,
    listId,
    stickyTitles,
    handleTitleClick,
  ]);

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
      className={cx(s.scroll_area, { [s.grouped]: hasGroups })}
      tabIndex={-1}
      onScroll={handleLoadMore}
      onMouseDownCapture={handleMouseDownCapture}
      onClickCapture={handleClickCapture}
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
