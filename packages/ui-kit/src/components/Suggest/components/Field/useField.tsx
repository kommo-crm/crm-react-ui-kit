import React, {
  type ComponentPropsWithoutRef,
  type FocusEvent,
  type ForwardedRef,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react';
import cx from 'classnames';

import { isComposingKey } from '@ui-kit/components/Select/utils/isComposingKey';
import { Spinner, SpinnerPrimaryTheme } from '@ui-kit/components/Spinner';
import { KeyboardKey } from '@ui-kit/lib/keyboard';
import { mergeRefs } from '@ui-kit/lib/utils';

import { getOptionId, useSuggestContext } from '../../Suggest.context';
import { getCompletion } from '../../utils/findText';
import { getItemText } from '../../utils/getItemText';
import { getTabStops } from '../../utils/getTabStops';

import s from './SuggestField.module.css';

type I = HTMLInputElement;

type FieldProps = Omit<ComponentPropsWithoutRef<'input'>, 'onChange'> & {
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
    after,
    placeholder,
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
    frame,
    setFrame,
    scrollToOptionRef,
    setActiveIndex,
    open,
    close,
    type,
    select,
    cancel,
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

  const isEditable = !isDisabled && !isReadonly;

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
   * A press on the icon or the spinner keeps the focus in the input: leaving it
   * would end the edit.
   */
  useLayoutEffect(() => {
    if (!frame) {
      return undefined;
    }

    const handleMouseDown = (event: globalThis.MouseEvent) => {
      const { target } = event;

      if (
        target instanceof Element &&
        !target.closest('a, button, input, select, textarea, [tabindex]')
      ) {
        event.preventDefault();
      }
    };

    frame.addEventListener('mousedown', handleMouseDown);

    return () => frame.removeEventListener('mousedown', handleMouseDown);
  }, [frame]);

  /**
   * Flag, the field keeps the focus while the window of the browser loses it:
   * the return to the window does not open the list.
   */
  const isWindowLeftRef = useRef(false);

  const handleFocus = (event: FocusEvent<I>) => {
    onFocus?.(event);

    const isWindowReturn = isWindowLeftRef.current;

    isWindowLeftRef.current = false;

    if (!event.defaultPrevented && isEditable && !isWindowReturn) {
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
   * without the text that was not selected.
   */
  const handleEnter = (event: KeyboardEvent<I>) => {
    if (sendPending()) {
      event.preventDefault();
    } else if (hasOptions) {
      event.preventDefault();
      select(activeIndex);
    } else {
      leave();
    }
  };

  /**
   * The panel stands at the end of the page: Tab goes to a control
   * of a state row, e.g. the link to try again.
   */
  const handleTab = (event: KeyboardEvent<I>) => {
    const stop = panelRef.current && getTabStops(panelRef.current)[0];

    if (stop) {
      event.preventDefault();
      stop.focus();
    }
  };

  const handleKeyDown = (event: KeyboardEvent<I>) => {
    onKeyDown?.(event);

    if (
      event.defaultPrevented ||
      !isEditable ||
      isComposingKey(event) ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    ) {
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

  const activeItem = hasOptions ? list.items[activeIndex] : undefined;

  const completion =
    isAutocompleteEnabled && activeItem && !isWaiting && (isQuery || !text)
      ? getCompletion(getItemText(activeItem), text)
      : '';

  return {
    completion,
    fieldProps: {
      'autoComplete': 'off',
      ...props,
      'ref': refs,
      'className': cx(s.field, className),
      'value': text,
      /**
       * The completion stands in place of the placeholder.
       */
      'placeholder': completion && !text ? undefined : placeholder,
      'isPlaceholderVisibleOnFocus': true,
      'after': isLoading ? <Spinner theme={SpinnerPrimaryTheme} /> : after,
      'role': 'combobox',
      'aria-expanded': isShown,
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
