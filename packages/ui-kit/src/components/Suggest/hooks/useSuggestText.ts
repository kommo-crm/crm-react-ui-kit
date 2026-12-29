import { useLayoutEffect, useReducer, useRef, useState } from 'react';

import { type SuggestItem } from '../Suggest.types';
import { getItemText } from '../utils/getItemText';

import { useControllableState } from './useControllableState';
import { useLatestCallback } from './useLatestCallback';

interface SuggestTextOptions {
  /**
   * Selected option; null – nothing is selected.
   */
  selected: SuggestItem | null;
  /**
   * Selects an option or nothing.
   */
  changeValue: (item: SuggestItem | null) => void;
  /**
   * Flag, the list is open.
   */
  isOpen: boolean;
  /**
   * Text of the consumer.
   */
  value?: string;
  /**
   * Initial text of the uncontrolled field.
   */
  defaultValue?: string;
  /**
   * Callback on a change of the text by `Suggest`.
   */
  onChange?: (text: string) => void;
}

/**
 * Stores the text of the field and tells a query from the text of the selected
 * option.
 */
export const useSuggestText = (options: SuggestTextOptions) => {
  const { selected, changeValue, isOpen, value, defaultValue, onChange } =
    options;

  const selectedText = selected ? getItemText(selected) : '';

  const {
    value: text,
    isControlled: isTextControlled,
    change,
    setOwnValue: setOwnText,
  } = useControllableState({
    value,
    defaultValue: defaultValue ?? selectedText,
    emptyValue: '',
    onChange,
  });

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
   * The consumer can open the list too, so the query is resumed in the render
   * that opens it: the list never shows the options of another query.
   */
  const [wasOpen, setWasOpen] = useState(false);

  if (wasOpen !== isOpen) {
    setWasOpen(isOpen);

    if (isOpen) {
      resumeQuery();
    }
  }

  const changeText = (nextText: string) => {
    if (nextText !== text) {
      change(nextText);
    }
  };

  /**
   * A text that does not search becomes a query when the list opens.
   */
  const typeText = (nextText: string, isSearch: boolean) => {
    isEditedRef.current = true;

    if (isSearch) {
      setIsQuery(true);
    }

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
