import React, { useId, useLayoutEffect, useRef, useState } from 'react';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

/**
 * The search is the one of `Select.Search`: a change of the pause, of the pending
 * query or of the built-in filter there changes `Suggest` too.
 */
import { useAppliedQuery } from '@ui-kit/components/Select/components/Search/hooks/useAppliedQuery/useAppliedQuery';
import { createDefaultFilter } from '@ui-kit/components/Select/utils/createDefaultFilter/createDefaultFilter';

import { useLatestCallback } from './hooks/useLatestCallback';

import { useSuggestValue } from './hooks/useSuggestValue';

import { SuggestEmpty } from './components/Empty';
import { SuggestError } from './components/Error';
import { SuggestInlineInput, SuggestInput } from './components/Field';
import { SuggestGroup } from './components/Group';
import { SuggestItem } from './components/Item';
import { SuggestList } from './components/List';
import { OutsideClickGuard } from './components/OutsideClickGuard';

import { EMPTY_LIST, SuggestProvider } from './Suggest.context';
import { ROOT_DISPLAY_NAME } from './Suggest.parts';
import { type SuggestProps } from './Suggest.props';
import { type SuggestThemeType } from './Suggest.themes';

const SuggestRoot = (props: SuggestProps) => {
  const {
    theme,
    filter = createDefaultFilter,
    onSearch,
    searchDelay,
    minQueryLength = 0,
    isLoading = false,
    isAutocompleteEnabled = false,
    isHighlightEnabled = false,
    children,
  } = props;

  const themeClassName = useThemeClassName<SuggestThemeType>(theme);

  const {
    selected,
    text,
    query,
    isQuery,
    typeText,
    selectItem,
    restoreText,
    resumeQuery,
    settleText,
  } = useSuggestValue(props);

  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [frame, setFrame] = useState<HTMLElement | null>(null);
  const [after, setAfter] = useState<HTMLElement | null>(null);
  const [list, setList] = useState(EMPTY_LIST);

  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const isListPressRef = useRef(false);
  const isFocusReturnRef = useRef(false);
  const scrollToOptionRef = useRef<((index: number) => void) | null>(null);

  /**
   * A shorter query is not a search: it cancels the pending one and leaves
   * the options of the last search as they are.
   */
  const isLongEnough = query.length >= minQueryLength;

  const { appliedQuery, applyPending } = useAppliedQuery({
    query,
    onSearch,
    isActive: isLongEnough,
    delay: searchDelay,
  });

  const isPending =
    onSearch !== undefined && filter === null && appliedQuery !== query;
  const isWaiting = isLoading || isPending;

  /**
   * Without a pause `appliedQuery` follows the query in the next render:
   * the spinner would show for that render.
   */
  const isSpinnerShown =
    isLoading ||
    (isPending && isLongEnough && query !== '' && Boolean(searchDelay));

  /**
   * The previous options stay in an open list until the answer comes:
   * otherwise the list would blink on each letter. A closed one opens with
   * the answer.
   */
  const wasShownRef = useRef(false);
  const hasOptions = list.items.length > 0;
  const hasContent = isWaiting
    ? wasShownRef.current && hasOptions && !list.hasError
    : hasOptions || list.hasEmpty || list.hasError;
  const isShown = isOpen && isLongEnough && hasContent;

  useLayoutEffect(() => {
    wasShownRef.current = isShown;
  });

  const returnFocus = useLatestCallback(() => {
    isFocusReturnRef.current = true;
    inputRef.current?.focus({ preventScroll: true });
    isFocusReturnRef.current = false;
  });

  const open = useLatestCallback(() => {
    resumeQuery();
    setIsOpen(true);
  });

  const close = useLatestCallback(() => {
    setIsOpen(false);
  });

  const type = useLatestCallback((nextText: string) => {
    typeText(nextText);
    setIsOpen(true);
  });

  const select = useLatestCallback((index: number) => {
    const item = list.items[index];

    if (item && !isWaiting) {
      selectItem(item);
      setIsOpen(false);
    }
  });

  const cancel = useLatestCallback(() => {
    restoreText();
    setIsOpen(false);
  });

  const settle = useLatestCallback(settleText);

  const leave = useLatestCallback(() => {
    settleText();
    setIsOpen(false);
  });

  const sendPending = useLatestCallback(
    () => applyPending() && filter === null
  );

  return (
    <SuggestProvider
      themeClassName={themeClassName}
      selected={selected}
      text={text}
      query={query}
      filter={filter}
      isQuery={isQuery}
      isSpinnerShown={isSpinnerShown}
      isWaiting={isWaiting}
      isOpen={isOpen && isLongEnough}
      isShown={isShown}
      isAutocompleteEnabled={isAutocompleteEnabled}
      isHighlightEnabled={isHighlightEnabled}
      activeIndex={Math.min(activeIndex, Math.max(list.items.length - 1, 0))}
      list={list}
      listId={listId}
      inputRef={inputRef}
      panelRef={panelRef}
      frame={frame}
      setFrame={setFrame}
      after={after}
      setAfter={setAfter}
      isListPressRef={isListPressRef}
      isFocusReturnRef={isFocusReturnRef}
      scrollToOptionRef={scrollToOptionRef}
      setList={setList}
      setActiveIndex={setActiveIndex}
      returnFocus={returnFocus}
      open={open}
      close={close}
      type={type}
      select={select}
      cancel={cancel}
      settle={settle}
      leave={leave}
      sendPending={sendPending}
    >
      <OutsideClickGuard isShown={isShown} inputRef={inputRef} />
      {children}
    </SuggestProvider>
  );
};

SuggestRoot.displayName = ROOT_DISPLAY_NAME;

export const Suggest = Object.assign(SuggestRoot, {
  /**
   * Field with a border: `Input` connected to the list.
   */
  Input: SuggestInput,
  /**
   * Field without a border: `InlineInput` connected to the list.
   */
  InlineInput: SuggestInlineInput,
  /**
   * Panel with the options, groups and state rows, as wide as the field.
   */
  List: SuggestList,
  /**
   * Group of options with a title that stays in view.
   */
  Group: SuggestGroup,
  /**
   * Option.
   */
  Item: SuggestItem,
  /**
   * Row shown when no option matches.
   */
  Empty: SuggestEmpty,
  /**
   * Row shown when the options fail to load.
   */
  Error: SuggestError,
});
