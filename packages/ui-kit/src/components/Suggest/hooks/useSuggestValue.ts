import { useLayoutEffect, useReducer, useRef, useState } from 'react';

import { type SuggestProps } from '../Suggest.props';
import { type SuggestItem } from '../Suggest.types';
import { getItemText } from '../utils/getItemText';

import { useLatestCallback } from './useLatestCallback';

/**
 * Stores the selected option and the text of the field. Each of them is
 * controlled or not on its own, and the mode is chosen on mount.
 */
export const useSuggestValue = (
  props: Pick<
    SuggestProps,
    | 'value'
    | 'defaultValue'
    | 'onChange'
    | 'inputValue'
    | 'defaultInputValue'
    | 'onInputValueChange'
  >
) => {
  const {
    value,
    defaultValue = null,
    onChange,
    inputValue,
    defaultInputValue,
    onInputValueChange,
  } = props;

  const { current: isValueControlled } = useRef(value !== undefined);
  const { current: isTextControlled } = useRef(inputValue !== undefined);

  const [ownValue, setOwnValue] = useState(defaultValue);
  const selected = isValueControlled ? (value ?? null) : ownValue;
  const selectedText = selected ? getItemText(selected) : '';

  const [ownText, setOwnText] = useState(defaultInputValue ?? selectedText);
  const text = isTextControlled ? (inputValue ?? '') : ownText;

  /**
   * Flag, the text searches the options. The text of the selected option does
   * not: the list opens with all options. An initial text becomes a query when
   * the list opens, so `onSearch` gets it too.
   */
  const [isQuery, setIsQuery] = useState(false);

  /**
   * Flag, the user has changed the text since the last selection or exit.
   * A text that differs for another reason, e.g. the consumer has set it, is
   * a query but not an edit.
   */
  const isEditedRef = useRef(false);

  /**
   * Flag, `onChange(null)` waits for the answer of the consumer: the next
   * render has a value of `null`, or the value that the consumer has kept.
   */
  const isNullAskedRef = useRef(false);
  const [nullsCount, countNull] = useReducer((count: number) => count + 1, 0);

  const changeText = (nextText: string) => {
    if (nextText === text) {
      return;
    }

    if (!isTextControlled) {
      setOwnText(nextText);
    }

    onInputValueChange?.(nextText);
  };

  const changeValue = (item: SuggestItem | null) => {
    if (!isValueControlled) {
      setOwnValue(item);
    }

    onChange?.(item);
  };

  const typeText = (nextText: string) => {
    isEditedRef.current = true;
    setIsQuery(true);
    changeText(nextText);
  };

  const selectItem = (item: SuggestItem) => {
    isEditedRef.current = false;
    setIsQuery(false);
    changeText(getItemText(item));
    changeValue(item);
  };

  /**
   * Drops the edit: the text of the selected option comes back.
   */
  const restoreText = () => {
    isEditedRef.current = false;
    setIsQuery(false);
    changeText(selectedText);
  };

  /**
   * Makes a text that was not selected a query again, e.g. on a return
   * to the field.
   */
  const resumeQuery = () => {
    if (text !== selectedText) {
      setIsQuery(true);
    }
  };

  /**
   * Ends the edit when the user leaves the field: a text that is not the one
   * of the selected option leaves nothing selected.
   */
  const settleText = () => {
    const isEdited = isEditedRef.current;

    isEditedRef.current = false;

    if (text === selectedText) {
      setIsQuery(false);
    } else if (isEdited && selected) {
      isNullAskedRef.current = true;
      changeValue(null);
      countNull();
    }
  };

  /**
   * The consumer can pass a new object on each render, so the option is
   * compared by its value and text.
   */
  const selectedKey = selected
    ? `${typeof selected.value}:${selected.value}:${selectedText}`
    : null;
  const selectedKeyRef = useRef(selectedKey);

  const applyValue = useLatestCallback(() => {
    const isNullAsked = isNullAskedRef.current;

    isNullAskedRef.current = false;

    if (selectedKeyRef.current === selectedKey) {
      if (isNullAsked && selected) {
        restoreText();
      }

      return;
    }

    selectedKeyRef.current = selectedKey;

    if (isNullAsked && !selected) {
      return;
    }

    if (isTextControlled) {
      setIsQuery((isStillQuery) => isStillQuery && text !== selectedText);
    } else {
      isEditedRef.current = false;
      setIsQuery(false);
      setOwnText(selectedText);
    }
  });

  useLayoutEffect(applyValue, [selectedKey, nullsCount, applyValue]);

  return {
    selected,
    text,
    query: isQuery ? text.trim() : '',
    isQuery,
    typeText,
    selectItem,
    restoreText,
    resumeQuery,
    settleText,
  };
};
