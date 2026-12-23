import React, {
  forwardRef,
  type KeyboardEvent,
  type FocusEvent,
  isValidElement,
  type MouseEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react';
import cx from 'classnames';

import { Popup, type PopupCloseReason } from '@ui-kit/components/Popup';
import { ScrollArea } from '@ui-kit/components/ScrollArea';
/**
 * An option is recognized the way `Select` does it: by the prop `item`.
 */
import {
  isOption,
  type OptionElement,
} from '@ui-kit/components/Select/utils/isOption';
import { KeyboardKey } from '@ui-kit/lib/keyboard';
import {
  collectOptionGroups,
  type IndexedOption,
  useGroupTitles,
  useTitleClick,
} from '@ui-kit/lib/optionGroups';
import { mergeRefs } from '@ui-kit/lib/utils';

import { useLatestCallback } from '../../hooks/useLatestCallback';
import { EMPTY_LIST, useSuggestContext } from '../../Suggest.context';
import { LIST_DISPLAY_NAME } from '../../Suggest.parts';
import { findControl, getTabStops } from '../../utils/controls';

import { SuggestEmpty } from '../Empty';
import { SuggestError } from '../Error';
import { type GroupProps, GroupSlotContext, SuggestGroup } from '../Group';

import { getListName } from './getListName';
import { type ListProps } from './List.props';
import { SuggestScrollAreaTheme } from './List.theme';
import { OptionSlot } from './OptionSlot';
import { useFrameWidth } from './useFrameWidth';

import s from './SuggestList.module.css';

type D = HTMLDivElement;

const isGroup = (child: ReactNode): child is ReactElement<GroupProps> =>
  isValidElement(child) && child.type === SuggestGroup;

const isEmptyRow = (child: ReactNode) =>
  isValidElement(child) && child.type === SuggestEmpty;

const isErrorRow = (child: ReactNode) =>
  isValidElement(child) && child.type === SuggestError;

export const SuggestList = forwardRef<D, ListProps>((props, ref) => {
  const {
    children,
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

  const {
    themeClassName,
    selected,
    query,
    filter,
    isWaiting,
    isOpen,
    isShown,
    isHighlightEnabled,
    activeIndex,
    list,
    listId,
    inputRef,
    panelRef,
    frame,
    afterRef,
    isListPressRef,
    scrollToOptionRef,
    setList,
    setActiveIndex,
    returnFocus,
    select,
    cancel,
    leave,
  } = useSuggestContext(LIST_DISPLAY_NAME);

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
    groupsCount,
    rest: rows,
  } = useMemo(() => {
    const collected = collectOptionGroups({
      children: shownChildren,
      isOption,
      isGroup,
      isShown: (option: OptionElement) =>
        !matches || matches(option.props.item),
    });

    return {
      ...collected,
      items: collected.options.map((option) => option.props.item),
      groupsCount: collected.entries.filter(({ type }) => type === 'group')
        .length,
    };
  }, [shownChildren, matches]);

  const hasEmpty = rows.some(isEmptyRow);
  const hasError = rows.some(isErrorRow);

  /**
   * The consumer passes new children on each render: the root renders again
   * only when the options change. They are compared by reference: the consumer
   * can keep data of its own in an item.
   */
  useLayoutEffect(() => {
    const isSame =
      list.hasEmpty === hasEmpty &&
      list.hasError === hasError &&
      list.items.length === items.length &&
      list.items.every((item, index) => item === items[index]);

    if (!isSame) {
      setList({ items, hasEmpty, hasError });
    }
  }, [list, items, hasEmpty, hasError, setList]);

  /**
   * The keys of the field select the options of this list only.
   */
  useLayoutEffect(() => () => setList(EMPTY_LIST), [setList]);

  const { scrollToGroup, scrollToOption } = useGroupTitles({
    viewportRef,
    listRef: optionsRef,
    entries,
    stickyTitles,
  });

  const { handleTitleClick, handleMouseDownCapture, handleClickCapture } =
    useTitleClick({ viewportRef, scrollToGroup });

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

  const resetHighlight = useLatestCallback(() => {
    const index = query ? 0 : Math.max(selectedIndex, 0);

    setActiveIndex(index);

    if (index > 0) {
      scrollToOption(index);
    } else if (viewportRef.current) {
      viewportRef.current.scrollTop = 0;
    }
  });

  /**
   * A new query and the answer to it highlight the first option, the list
   * that opens with all options – the selected one.
   */
  useLayoutEffect(() => {
    if (isShown) {
      resetHighlight();
    }
  }, [isShown, query, isWaiting, resetHighlight]);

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

  const width = useFrameWidth(frame, afterRef, isShown);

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
                index: entry.index,
                groupsCount,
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
    </ScrollArea>
  );

  const renderContent = () => {
    if (hasError) {
      return rows.find(isErrorRow);
    }

    return items.length > 0 ? renderOptions() : rows.find(isEmptyRow);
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
