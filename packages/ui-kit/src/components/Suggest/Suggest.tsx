import React, {
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { useControllableState } from './hooks/useControllableState';
import { useLatestCallback } from './hooks/useLatestCallback';

import { SuggestEmpty } from './components/Empty';
import { SuggestError } from './components/Error';
import { SuggestField } from './components/Field';
import { SuggestGroup } from './components/Group';
import { SuggestGroupTitle } from './components/GroupTitle';
import { SuggestInlineInput } from './components/InlineInput';
import { SuggestInput } from './components/Input';
import { SuggestItem } from './components/Item';
import { SuggestList } from './components/List';
import { SuggestLoadingMore } from './components/LoadingMore';
import { SuggestTextArea } from './components/TextArea';

import {
  EMPTY_FIELD,
  EMPTY_LIST,
  type SuggestFieldState,
  SuggestProvider,
} from './Suggest.context';
import { ROOT_DISPLAY_NAME } from './Suggest.parts';
import { type SuggestProps } from './Suggest.props';
import { type SuggestThemeType } from './Suggest.themes';
import {
  type SuggestFieldElement,
  type SuggestItem as SuggestItemType,
} from './Suggest.types';

const SuggestRoot = (props: SuggestProps) => {
  const { theme, isLoading = false, children } = props;

  const themeClassName = useThemeClassName<SuggestThemeType>(theme);

  const { value: selected, change: changeSelected } =
    useControllableState<SuggestItemType | null>({
      value: props.value,
      defaultValue: props.defaultValue ?? null,
      emptyValue: null,
      onChange: props.onChange,
    });

  const { value: isOpen, change: changeIsOpen } = useControllableState({
    value: props.isOpen,
    defaultValue: props.isDefaultOpen ?? false,
    emptyValue: false,
    onChange: props.onOpenChange,
  });

  const [activeIndex, setActiveIndex] = useState(0);
  const [list, setList] = useState(EMPTY_LIST);
  const [field, setField] = useState(EMPTY_FIELD);

  const listId = useId();
  const latestFieldRef = useRef(EMPTY_FIELD);
  const inputRef = useRef<SuggestFieldElement | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const isListPressRef = useRef(false);
  const scrollToOptionRef = useRef<((index: number) => void) | null>(null);

  const updateField = useCallback((nextField: SuggestFieldState) => {
    latestFieldRef.current = nextField;
    setField(nextField);
  }, []);

  const changeValue = useLatestCallback(changeSelected);

  /**
   * The field closes the list when it is gone. A `Suggest` that is gone with
   * its field has nothing to report.
   */
  const isMountedRef = useRef(false);

  useLayoutEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const changeOpen = useLatestCallback((isNextOpen: boolean) => {
    if (isNextOpen !== isOpen && isMountedRef.current) {
      changeIsOpen(isNextOpen);
    }
  });

  return (
    <SuggestProvider
      themeClassName={themeClassName}
      selected={selected}
      changeValue={changeValue}
      isOpen={isOpen}
      changeOpen={changeOpen}
      isLoading={isLoading}
      activeIndex={Math.min(activeIndex, Math.max(list.items.length - 1, 0))}
      setActiveIndex={setActiveIndex}
      list={list}
      setList={setList}
      field={field}
      latestFieldRef={latestFieldRef}
      setField={updateField}
      listId={listId}
      inputRef={inputRef}
      panelRef={panelRef}
      isListPressRef={isListPressRef}
      scrollToOptionRef={scrollToOptionRef}
    >
      {children}
    </SuggestProvider>
  );
};

SuggestRoot.displayName = ROOT_DISPLAY_NAME;

export const Suggest = Object.assign(SuggestRoot, {
  /**
   * Element around the field: connects it to the list and stores its text.
   */
  Field: SuggestField,
  /**
   * Field with a border: `Input` with a spinner.
   */
  Input: SuggestInput,
  /**
   * Field without a border: `InlineInput` with a spinner.
   */
  InlineInput: SuggestInlineInput,
  /**
   * Field of several lines: `TextArea` with a spinner.
   */
  TextArea: SuggestTextArea,
  /**
   * Panel with the options, groups and state rows, as wide as the field.
   */
  List: SuggestList,
  /**
   * Group of options.
   */
  Group: SuggestGroup,
  /**
   * Title of a group, which stays in view.
   */
  GroupTitle: SuggestGroupTitle,
  /**
   * Option.
   */
  Item: SuggestItem,
  /**
   * Row after the options while the next portion loads.
   */
  LoadingMore: SuggestLoadingMore,
  /**
   * Row shown when no option matches.
   */
  Empty: SuggestEmpty,
  /**
   * Row shown when the options fail to load.
   */
  Error: SuggestError,
});
