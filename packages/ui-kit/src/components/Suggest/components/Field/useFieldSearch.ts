import { useLayoutEffect, useRef } from 'react';

/**
 * The search is the one of `Select.Search`: a change of the pause, of the pending
 * query or of the built-in filter there changes `Suggest` too.
 */
import { useAppliedQuery } from '@ui-kit/components/Select/components/Search/hooks/useAppliedQuery/useAppliedQuery';
import { createDefaultFilter } from '@ui-kit/components/Select/utils/createDefaultFilter/createDefaultFilter';

import { useLatestCallback } from '../../hooks/useLatestCallback';
import { useSuggestText } from '../../hooks/useSuggestText';
import { useSuggestContext } from '../../Suggest.context';
import { FIELD_DISPLAY_NAME } from '../../Suggest.parts';

import { type FieldProps } from './Field.props';

type SearchProps = Pick<
  FieldProps,
  | 'value'
  | 'defaultValue'
  | 'onChange'
  | 'filter'
  | 'onSearch'
  | 'searchDelay'
  | 'minQueryLength'
>;

interface FieldState {
  /**
   * Flag, the user can edit the field.
   */
  isEditable: boolean;
  /**
   * Reads from the element whether the user can edit the field.
   */
  checkEditable: () => boolean;
  /**
   * Flag, the field is a `textarea`.
   */
  isMultiline: boolean;
}

/**
 * Stores the text of the field, searches with it and decides whether the list
 * is shown.
 */
export const useFieldSearch = (
  props: SearchProps,
  { isEditable, checkEditable, isMultiline }: FieldState
) => {
  const {
    value,
    defaultValue,
    onChange,
    filter = createDefaultFilter,
    onSearch,
    searchDelay,
    minQueryLength = 0,
  } = props;

  const {
    selected,
    changeValue,
    isOpen,
    changeOpen,
    isLoading,
    list,
    inputRef,
  } = useSuggestContext(FIELD_DISPLAY_NAME);

  const {
    text,
    query,
    isQuery,
    typeText,
    selectItem,
    restoreText,
    resumeQuery,
    settleText,
  } = useSuggestText({
    selected,
    changeValue,
    isOpen,
    value,
    defaultValue,
    onChange,
  });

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
  const isReady = isOpen && isLongEnough && isEditable;
  const isShown = isReady && hasContent;

  useLayoutEffect(() => {
    wasShownRef.current = isShown;
  });

  /**
   * Flag, the focus comes back from the list: it does not open a closed one.
   */
  const isFocusReturnRef = useRef(false);

  const returnFocus = useLatestCallback(() => {
    isFocusReturnRef.current = true;
    inputRef.current?.focus({ preventScroll: true });
    isFocusReturnRef.current = false;
  });

  /**
   * State that the current press has asked for; null – none. One press gives
   * several events, such as `focus` and `click`: with `isOpen` that has not
   * changed each of them would call `onOpenChange`.
   */
  const askedOpenRef = useRef<boolean | null>(null);

  const startPress = useLatestCallback(() => {
    askedOpenRef.current = null;
  });

  useLayoutEffect(() => {
    askedOpenRef.current = null;
  }, [isOpen]);

  const askOpen = (isNextOpen: boolean) => {
    if (askedOpenRef.current !== isNextOpen) {
      askedOpenRef.current = isNextOpen;
      changeOpen(isNextOpen);
    }
  };

  const open = useLatestCallback(() => {
    resumeQuery();
    askOpen(true);
  });

  const close = useLatestCallback(() => askOpen(false));

  /**
   * A line break in a closed list does not open it: the next Enter would
   * select an option in place of another break.
   */
  const type = useLatestCallback((nextText: string, isLineBreak: boolean) => {
    const isSearch = checkEditable() && (isShown || !isLineBreak);

    typeText(nextText, isSearch);

    if (isSearch) {
      /**
       * A paste from the menu changes the text without a press.
       */
      startPress();
      askOpen(true);
    }
  });

  const select = useLatestCallback((index: number) => {
    const item = list.items[index];

    if (item && !isWaiting) {
      selectItem(item);
      askOpen(false);
    }
  });

  /**
   * One key would clear all lines of a `textarea`, and an undo of the browser
   * would not bring them back.
   */
  const cancel = useLatestCallback(() => {
    if (!isMultiline) {
      restoreText();
    }

    askOpen(false);
  });

  const settle = useLatestCallback(settleText);

  const leave = useLatestCallback(() => {
    settleText();
    askOpen(false);
  });

  const sendPending = useLatestCallback(
    () => applyPending() && filter === null
  );

  return {
    text,
    query,
    isQuery,
    filter,
    isWaiting,
    isSpinnerShown,
    isReady,
    isShown,
    isFocusReturnRef,
    returnFocus,
    startPress,
    open,
    close,
    type,
    select,
    cancel,
    settle,
    leave,
    sendPending,
  };
};
