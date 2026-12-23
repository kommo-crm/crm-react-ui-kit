import React, {
  type ComponentPropsWithoutRef,
  type FocusEvent,
  type ForwardedRef,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import cx from 'classnames';

import { isComposingKey } from '@ui-kit/components/Select/utils/isComposingKey';
import { Spinner, SpinnerPrimaryTheme } from '@ui-kit/components/Spinner';
import { KeyboardKey } from '@ui-kit/lib/keyboard';
import { isValidRenderValue, mergeRefs } from '@ui-kit/lib/utils';

import { getOptionId, useSuggestContext } from '../../Suggest.context';
import { getTabStops } from '../../utils/controls';
import { getCompletion } from '../../utils/findText';
import { getItemText } from '../../utils/getItemText';

import { useFieldPress } from './useFieldPress';

import s from './SuggestField.module.css';

type I = HTMLInputElement;

type FieldProps = Omit<
  ComponentPropsWithoutRef<'input'>,
  'onChange' | 'disabled'
> & {
  /**
   * `disabled` status.
   */
  isDisabled?: boolean;
  /**
   * `readonly` status.
   */
  isReadonly?: boolean;
  /**
   * Icon on the right.
   */
  after?: ReactNode;
};

/**
 * Connects an input of the kit to the list: the text, the keys, the focus and
 * the ARIA attributes of a combobox.
 */
export const useField = (
  fieldName: string,
  props: FieldProps,
  ref: ForwardedRef<I>
) => {
  const {
    isDisabled = false,
    isReadonly = false,
    readOnly = isReadonly,
    after,
    className,
    onFocus,
    onBlur,
    onClick,
    onKeyDown,
  } = props;

  const {
    text,
    isQuery,
    isLoading,
    isWaiting,
    isShown,
    isAutocompleteEnabled,
    activeIndex,
    list,
    listId,
    inputRef,
    panelRef,
    isListPressRef,
    isFocusReturnRef,
    setFrame,
    afterRef,
    scrollToOptionRef,
    setActiveIndex,
    open,
    close,
    type,
    select,
    cancel,
    settle,
    leave,
    sendPending,
  } = useSuggestContext(fieldName);

  const refs = useMemo(() => mergeRefs(inputRef, ref), [inputRef, ref]);

  /**
   * `Input` and `InlineInput` render the input right inside its frame, without
   * the text of an error: the list stands under the frame. With another
   * markup the list would be attached to another element.
   */
  useLayoutEffect(() => {
    setFrame(inputRef.current?.parentElement ?? null);
  });

  /**
   * The list has nothing to stand under without the field. In StrictMode
   * effects also run again for a field that stays on the page.
   */
  useEffect(
    () => () => {
      if (!inputRef.current) {
        close();
      }
    },
    [inputRef, close]
  );

  const isEditable = !isDisabled && !readOnly;

  useLayoutEffect(() => {
    if (!isEditable) {
      close();
    }
  }, [isEditable, close]);

  /**
   * WebKit keeps the focus in a disabled input, and `focus()` of the consumer
   * after a request would do nothing: the list would stay closed.
   */
  useLayoutEffect(() => {
    if (isDisabled) {
      inputRef.current?.blur();
    }
  }, [isDisabled, inputRef]);

  /**
   * A button that leaves the focus in the field gets no blur of it: without
   * the click its handler would read the previous value under the new text.
   */
  useFieldPress({
    isEnabled: isEditable,
    inputRef,
    rootClassName: s.field,
    isListPressRef,
    onClickOutside: () => {
      const input = inputRef.current;

      if (isShown || input?.ownerDocument.activeElement === input) {
        leave();
      }
    },
  });

  /**
   * Flag, the field keeps the focus while the window of the browser loses it:
   * the return to the window does not open the list.
   */
  const isWindowLeftRef = useRef(false);

  const handleFocus = (event: FocusEvent<I>) => {
    onFocus?.(event);

    const isWindowReturn = isWindowLeftRef.current;

    isWindowLeftRef.current = false;

    if (
      !event.defaultPrevented &&
      isEditable &&
      !isWindowReturn &&
      !isFocusReturnRef.current
    ) {
      open();
    }
  };

  const handleBlur = (event: FocusEvent<I>) => {
    onBlur?.(event);

    if (event.target === event.target.ownerDocument.activeElement) {
      isWindowLeftRef.current = true;

      return;
    }

    if (
      !event.defaultPrevented &&
      isEditable &&
      !panelRef.current?.contains(event.relatedTarget)
    ) {
      leave();
    }
  };

  const handleClick = (event: MouseEvent<I>) => {
    onClick?.(event);

    if (!event.defaultPrevented && isEditable) {
      open();
    }
  };

  const hasOptions = isShown && !list.hasError && list.items.length > 0;

  const handleArrow = (event: KeyboardEvent<I>, step: 1 | -1) => {
    event.preventDefault();

    if (sendPending()) {
      return;
    }

    if (!isShown) {
      open();
    } else if (hasOptions) {
      const count = list.items.length;
      const index = (activeIndex + step + count) % count;

      setActiveIndex(index);
      scrollToOptionRef.current?.(index);
    }
  };

  /**
   * Without options Enter stays with the form, which gets the value
   * without the text that was not selected. A held key does not: its first
   * press has selected an option or sent the query.
   */
  const handleEnter = (event: KeyboardEvent<I>) => {
    if (event.repeat || sendPending()) {
      event.preventDefault();
    } else if (hasOptions) {
      event.preventDefault();
      select(activeIndex);
    } else if (isWaiting) {
      /**
       * The list still opens with the answer.
       */
      settle();
    } else {
      leave();
    }
  };

  /**
   * The panel stands at the end of the page, so Tab goes to a control of its
   * state row by hand. Without one the list closes at once: the browser would
   * stop at the scrolled part of the list.
   */
  const handleTab = (event: KeyboardEvent<I>) => {
    const stop =
      !hasOptions && panelRef.current && getTabStops(panelRef.current)[0];

    if (stop) {
      event.preventDefault();
      stop.focus();
    } else {
      leave();
    }
  };

  const handleKeyDown = (event: KeyboardEvent<I>) => {
    onKeyDown?.(event);

    if (event.defaultPrevented || !isEditable || isComposingKey(event)) {
      return;
    }

    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
      /**
       * Enter with a modifier selects nothing, yet it sends the form.
       */
      if (event.key === KeyboardKey.ENTER) {
        leave();
      }

      return;
    }

    switch (event.key) {
      case KeyboardKey.ARROW_DOWN:
        handleArrow(event, 1);
        break;

      case KeyboardKey.ARROW_UP:
        handleArrow(event, -1);
        break;

      case KeyboardKey.ENTER:
        handleEnter(event);
        break;

      /**
       * A closed list leaves Escape to the page, e.g. to a modal.
       */
      case KeyboardKey.ESCAPE:
        if (isShown) {
          event.preventDefault();
          cancel();
        }

        break;

      case KeyboardKey.TAB:
        if (isShown) {
          handleTab(event);
        }

        break;
    }
  };

  const endContent = isLoading ? (
    <Spinner theme={SpinnerPrimaryTheme} />
  ) : (
    after
  );

  const activeItem = hasOptions ? list.items[activeIndex] : undefined;

  const completion =
    isAutocompleteEnabled && activeItem && !isWaiting && (isQuery || !text)
      ? getCompletion(getItemText(activeItem), text)
      : '';

  const [isCompletionFit, setIsCompletionFit] = useState(true);

  return {
    completionProps: {
      fieldName,
      completion,
      onFitChange: setIsCompletionFit,
    },
    fieldProps: {
      'autoComplete': 'off',
      ...props,
      'ref': refs,
      'className': cx(
        s.field,
        { [s.completed]: completion && !text && isCompletionFit },
        className
      ),
      'readOnly': readOnly,
      'value': text,
      'isPlaceholderVisibleOnFocus': true,
      'after': isValidRenderValue(endContent) ? (
        <span ref={afterRef} className={s.after}>
          {endContent}
        </span>
      ) : undefined,
      'role': 'combobox',
      'aria-expanded': hasOptions,
      'aria-controls': hasOptions ? listId : undefined,
      'aria-activedescendant': activeItem
        ? getOptionId(listId, activeIndex)
        : undefined,
      'aria-autocomplete': isAutocompleteEnabled
        ? ('both' as const)
        : ('list' as const),
      'onChange': (event: React.ChangeEvent<I>) => type(event.target.value),
      'onFocus': handleFocus,
      'onBlur': handleBlur,
      'onClick': handleClick,
      'onKeyDown': handleKeyDown,
    },
  };
};
