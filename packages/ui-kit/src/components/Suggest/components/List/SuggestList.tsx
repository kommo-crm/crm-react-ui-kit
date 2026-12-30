import React, {
  type FocusEvent,
  forwardRef,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { Popup, type PopupCloseReason } from '@ui-kit/components/Popup';
import { ScrollArea } from '@ui-kit/components/ScrollArea';
import { type OptionElement } from '@ui-kit/components/Select/utils/isOption';

import { KeyboardKey } from '@ui-kit/lib/keyboard';
import {
  type IndexedOption,
  useGroupTitles,
  useTitleClick,
} from '@ui-kit/lib/optionGroups';
import { mergeRefs } from '@ui-kit/lib/utils';

import { EMPTY_LIST, useSuggestContext } from '../../Suggest.context';
import { LIST_DISPLAY_NAME } from '../../Suggest.parts';
import { findControl, getTabStops } from '../../utils/controls';

import { GroupSlotContext } from '../Group';

import { collectList } from './collectList';
import { getListName } from './getListName';
import { type ListProps } from './List.props';
import {
  type SuggestListThemeType,
  SuggestScrollAreaTheme,
} from './List.themes';
import { OptionSlot } from './OptionSlot';
import { useFrameWidth } from './useFrameWidth';
import { useListHighlight } from './useListHighlight';
import { useLoadMore } from './useLoadMore';

import s from './SuggestList.module.css';

type D = HTMLDivElement;

export const SuggestList = forwardRef<D, ListProps>((props, ref) => {
  const {
    theme,
    children,
    isHighlightEnabled = false,
    onLoadMore,
    stickyTitles = 'single',
    className,
    style,
    onMouseDown,
    onPointerDownCapture,
    onKeyDown,
    onFocus,
    onBlur,
    ...rest
  } = props;

  const themeClassName = useThemeClassName<SuggestListThemeType>(theme);

  const {
    selected,
    activeIndex,
    setActiveIndex,
    list,
    setList,
    field,
    latestFieldRef,
    listId,
    inputRef,
    panelRef,
    isListPressRef,
    scrollToOptionRef,
  } = useSuggestContext(LIST_DISPLAY_NAME);

  const {
    query,
    filter,
    isOpen,
    isShown,
    frame,
    after,
    select,
    cancel,
    leave,
    returnFocus,
  } = field;

  const viewportRef = useRef<D>(null);
  const optionsRef = useRef<HTMLUListElement>(null);
  const refs = useMemo(() => mergeRefs(panelRef, ref), [panelRef, ref]);

  /**
   * The check is created once per change of the query and the filter:
   * the consumer prepares layouts and transliteration for a query, not for
   * each option.
   */
  const matches = useMemo(
    () => (isOpen && query && filter ? filter(query) : null),
    [isOpen, query, filter]
  );

  /**
   * A closed list collects nothing: on a page with many fields every render
   * would check all their options.
   */
  const shownChildren = isOpen ? children : null;

  const {
    entries,
    items,
    totalCount,
    titlesCount,
    emptyRow,
    errorRow,
    loadingMoreRow,
  } = useMemo(
    () => collectList(shownChildren, matches),
    [shownChildren, matches]
  );

  const hasEmpty = emptyRow !== null;
  const hasError = errorRow !== null;

  /**
   * The consumer passes new children on each render: the root renders again
   * only when the options change. They are compared by reference: the consumer
   * can keep data of its own in an item.
   */
  const isChanged =
    list.items.length !== items.length ||
    list.items.some((item, index) => item !== items[index]);

  /**
   * The keys of the field select the options of this list only.
   */
  useLayoutEffect(() => () => setList(EMPTY_LIST), [setList]);

  const { scrollToTitle, scrollToOption } = useGroupTitles({
    viewportRef,
    listRef: optionsRef,
    entries,
    titlesCount,
    stickyTitles,
  });

  const { handleTitleClick, handleMouseDownCapture, handleClickCapture } =
    useTitleClick({ viewportRef, scrollToTitle });

  useLayoutEffect(() => {
    scrollToOptionRef.current = isShown ? scrollToOption : null;

    return () => {
      scrollToOptionRef.current = null;
    };
  }, [isShown, scrollToOption, scrollToOptionRef]);

  const selectedValue = selected?.value;

  /**
   * Of the options with the same value the first one is selected.
   */
  const selectedIndex = items.findIndex(({ value }) => value === selectedValue);

  const { expectPortion } = useListHighlight({
    viewportRef,
    items,
    isChanged,
    selectedIndex,
    scrollToOption,
  });

  /**
   * A list with the state of the previous query renders once more: its options
   * would close an open list for that render.
   */
  useLayoutEffect(() => {
    const isSame =
      !isChanged && list.hasEmpty === hasEmpty && list.hasError === hasError;

    if (!isSame && latestFieldRef.current === field) {
      setList({ items, hasEmpty, hasError });
    }
  }, [
    list,
    items,
    isChanged,
    hasEmpty,
    hasError,
    field,
    latestFieldRef,
    setList,
  ]);

  const handleScroll = useLoadMore({
    viewportRef,
    isEnabled: items.length > 0 && !hasError && !loadingMoreRow,
    count: totalCount,
    onLoadMore:
      onLoadMore &&
      (() => {
        expectPortion();
        onLoadMore();
      }),
  });

  /**
   * The row with the focused link is gone, e.g. after a click on the link
   * to try again: the focus goes back to the field, not to the page.
   */
  const isFocusInsideRef = useRef(false);

  useLayoutEffect(() => {
    const doc = inputRef.current?.ownerDocument;

    if (
      isFocusInsideRef.current &&
      doc &&
      (doc.activeElement === doc.body || !doc.activeElement)
    ) {
      isFocusInsideRef.current = false;
      returnFocus();
    }
  });

  const width = useFrameWidth(frame, after, isShown);

  /**
   * `Popup` measures the panel again on a new object.
   */
  const panelStyle = useMemo(() => ({ ...style, width }), [style, width]);

  const listName = useMemo(
    () => (isShown ? getListName(inputRef.current) : {}),
    [isShown, inputRef]
  );

  /**
   * A press on the list keeps the focus in the field. A link or a button
   * of a state row takes it as usual.
   */
  const handleMouseDown = (event: MouseEvent<D>) => {
    onMouseDown?.(event);

    if (!findControl(event.target, event.currentTarget)) {
      event.preventDefault();
    }
  };

  /**
   * The panel stands at the end of the page, so Tab from its last control goes
   * on from the field, and Shift+Tab from the first one returns to it.
   */
  const handleKeyDown = (event: KeyboardEvent<D>) => {
    onKeyDown?.(event);

    if (event.defaultPrevented || event.key !== KeyboardKey.TAB) {
      return;
    }

    const stops = getTabStops(event.currentTarget);
    const edge = event.shiftKey ? stops[0] : stops.at(-1);

    if (event.target !== edge) {
      return;
    }

    isFocusInsideRef.current = false;
    returnFocus();

    if (event.shiftKey) {
      event.preventDefault();
    } else {
      /**
       * The browser looks for the next control after the handler: in an open
       * list it would find the same link again.
       */
      leave();
    }
  };

  /**
   * Safari does not focus a pressed button or link: the focus goes
   * to the panel, where the keys of the field do not work.
   */
  const handleFocus = (event: FocusEvent<D>) => {
    onFocus?.(event);

    if (event.target !== event.currentTarget) {
      isFocusInsideRef.current = true;
    } else if (!event.defaultPrevented) {
      returnFocus();
    }
  };

  const handlePointerDownCapture = (event: PointerEvent<D>) => {
    onPointerDownCapture?.(event);
    isListPressRef.current = true;
  };

  const handleBlur = (event: FocusEvent<D>) => {
    onBlur?.(event);

    const next = event.relatedTarget;

    if (
      event.defaultPrevented ||
      event.currentTarget.contains(next) ||
      event.target === event.target.ownerDocument.activeElement
    ) {
      return;
    }

    isFocusInsideRef.current = false;

    if (next !== inputRef.current) {
      leave();
    }
  };

  /**
   * The field handles a click outside itself, before the page does.
   */
  const handleRequestClose = (reason: PopupCloseReason) => {
    if (reason === 'escape') {
      isFocusInsideRef.current = false;
      returnFocus();
      cancel();
    }
  };

  const highlight = isHighlightEnabled ? query : '';

  const renderOption = ({ option, index }: IndexedOption<OptionElement>) => (
    <OptionSlot
      key={option.key}
      index={index}
      listId={listId}
      isActive={index === activeIndex}
      isSelected={index === selectedIndex}
      highlight={highlight}
      select={select}
      setActiveIndex={setActiveIndex}
    >
      {option}
    </OptionSlot>
  );

  const renderOptions = () => (
    <ScrollArea
      ref={viewportRef}
      theme={SuggestScrollAreaTheme}
      className={s.scroll_area}
      onMouseDownCapture={handleMouseDownCapture}
      onClickCapture={handleClickCapture}
      onScroll={handleScroll}
    >
      <ul
        ref={optionsRef}
        id={listId}
        role="listbox"
        className={s.options}
        {...listName}
      >
        {entries.map((entry) =>
          entry.type === 'option' ? (
            renderOption(entry)
          ) : (
            <GroupSlotContext.Provider
              key={entry.group.key}
              value={{
                title: entry.title,
                titleIndex: entry.titlesAbove - 1,
                titlesCount,
                stickyTitles,
                options: entry.options.map(renderOption),
                onTitleClick: handleTitleClick,
              }}
            >
              {entry.group}
            </GroupSlotContext.Provider>
          )
        )}
      </ul>
      {loadingMoreRow}
    </ScrollArea>
  );

  const renderContent = () => {
    if (hasError) {
      return errorRow;
    }

    return items.length > 0 ? renderOptions() : emptyRow;
  };

  /**
   * `scroll` chooses the side once per opening: the list that gets shorter
   * while the user types does not jump to the other side of the field.
   */
  return (
    <Popup
      {...rest}
      ref={refs}
      anchor={frame}
      isOpen={isShown}
      onRequestClose={handleRequestClose}
      overflowBehavior="scroll"
      className={cx(s.panel, themeClassName, className)}
      style={panelStyle}
      onMouseDown={handleMouseDown}
      onKeyDown={handleKeyDown}
      onPointerDownCapture={handlePointerDownCapture}
      onFocus={handleFocus}
      onBlur={handleBlur}
    >
      {isShown && renderContent()}
    </Popup>
  );
});

SuggestList.displayName = LIST_DISPLAY_NAME;
