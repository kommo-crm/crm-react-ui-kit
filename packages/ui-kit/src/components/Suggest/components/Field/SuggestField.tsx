import React, {
  Children,
  forwardRef,
  Fragment,
  isValidElement,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import cx from 'classnames';
import { Slot } from '@radix-ui/react-slot';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { mergeRefs } from '@ui-kit/lib/utils';

import {
  EMPTY_FIELD,
  type SuggestFieldState,
  useSuggestContext,
} from '../../Suggest.context';
import { FIELD_DISPLAY_NAME } from '../../Suggest.parts';

import { OutsideClickGuard } from '../OutsideClickGuard';

import { Completion } from './Completion';
import { FieldProvider } from './Field.context';
import { type FieldProps } from './Field.props';
import { type SuggestFieldThemeType } from './Field.themes';
import { useFieldPress } from './useFieldPress';
import { useFieldProps } from './useFieldProps';
import { useFieldSearch } from './useFieldSearch';
import { canEdit, useNativeField } from './useNativeField';

import s from './SuggestField.module.css';

type D = HTMLDivElement;

export const SuggestField = forwardRef<D, FieldProps>((props, ref) => {
  const {
    theme,
    value,
    defaultValue,
    onChange,
    filter,
    onSearch,
    searchDelay,
    minQueryLength,
    isAutocompleteEnabled = false,
    className,
    children,
    ...rest
  } = props;

  if (
    Children.count(children) !== 1 ||
    !isValidElement(children) ||
    children.type === Fragment
  ) {
    throw new Error(
      `\`${FIELD_DISPLAY_NAME}\` must have one element inside, the field`
    );
  }

  const themeClassName = useThemeClassName<SuggestFieldThemeType>(theme);

  const { isOpen, changeOpen, setField, inputRef, isListPressRef } =
    useSuggestContext(FIELD_DISPLAY_NAME);

  const rootRef = useRef<D>(null);
  const refs = useMemo(() => mergeRefs(rootRef, ref), [ref]);

  const [frame, setFrame] = useState<HTMLElement | null>(null);
  const [after, setAfter] = useState<HTMLElement | null>(null);

  const {
    ref: nativeRef,
    native,
    isEditable,
    checkEditable,
  } = useNativeField();

  const isMultiline = native?.tagName === 'TEXTAREA';

  const search = useFieldSearch(
    {
      value,
      defaultValue,
      onChange,
      minQueryLength,
      searchDelay,
      filter,
      onSearch,
    },
    { isEditable, checkEditable, isMultiline }
  );

  const {
    text,
    query,
    isWaiting,
    isReady,
    isShown,
    select,
    cancel,
    leave,
    returnFocus,
  } = search;

  const field = useMemo<SuggestFieldState>(
    () => ({
      query,
      filter: search.filter,
      isWaiting,
      isOpen: isReady,
      isShown,
      frame: frame ?? native,
      after,
      select,
      cancel,
      leave,
      returnFocus,
    }),
    [
      query,
      search.filter,
      isWaiting,
      isReady,
      isShown,
      frame,
      native,
      after,
      select,
      cancel,
      leave,
      returnFocus,
    ]
  );

  useLayoutEffect(() => setField(field), [field, setField]);

  /**
   * The list has nothing to stand under without the field. In StrictMode
   * effects also run again for a field that stays on the page.
   */
  useEffect(
    () => () => {
      if (!inputRef.current) {
        setField(EMPTY_FIELD);
        changeOpen(false);
      }
    },
    [inputRef, setField, changeOpen]
  );

  useLayoutEffect(() => {
    if (native && isOpen && !canEdit(native)) {
      changeOpen(false);
    }
  }, [native, isEditable, isOpen, changeOpen]);

  /**
   * WebKit keeps the focus in a disabled field, and `focus()` of the consumer
   * after a request would do nothing: the list would stay closed.
   */
  useLayoutEffect(() => {
    if (native?.matches(':disabled')) {
      native.blur();
    }
  });

  /**
   * A button that leaves the focus in the field gets no blur of it: without
   * the click its handler would read the previous value under the new text.
   */
  useFieldPress({
    isEnabled: isEditable,
    native,
    rootRef,
    isListPressRef,
    onPress: search.startPress,
    onClickOutside: () => {
      if (isOpen || native?.ownerDocument.activeElement === native) {
        leave();
      }
    },
  });

  const { fieldProps, completion } = useFieldProps({
    search,
    native,
    checkEditable,
    isMultiline,
    isAutocompleteEnabled,
  });

  const [isCompletionFit, setIsCompletionFit] = useState(true);

  const handleFitChange = (isFit: boolean) => setIsCompletionFit(isFit);

  return (
    <div
      {...rest}
      ref={refs}
      className={cx(
        s.field,
        completion && !text && isCompletionFit && s.completed,
        themeClassName,
        className
      )}
    >
      <OutsideClickGuard isShown={isShown} inputRef={inputRef} />
      <FieldProvider
        isSpinnerShown={search.isSpinnerShown}
        frame={frame}
        setFrame={setFrame}
        setAfter={setAfter}
      >
        <Slot ref={nativeRef} {...fieldProps}>
          {children}
        </Slot>
      </FieldProvider>
      {completion && native && (
        <Completion
          native={native}
          rootRef={rootRef}
          text={text}
          completion={completion}
          onFitChange={handleFitChange}
        />
      )}
    </div>
  );
});

SuggestField.displayName = FIELD_DISPLAY_NAME;
