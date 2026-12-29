import {
  type ChangeEvent,
  type FocusEvent,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  useRef,
} from 'react';

import { isComposingKey } from '@ui-kit/components/Select/utils/isComposingKey';

import { KeyboardKey } from '@ui-kit/lib/keyboard';

import { getOptionId, useSuggestContext } from '../../Suggest.context';
import { FIELD_DISPLAY_NAME } from '../../Suggest.parts';
import { type SuggestFieldElement } from '../../Suggest.types';
import { getTabStops } from '../../utils/controls';
import { getCompletion } from '../../utils/findText';
import { getItemText } from '../../utils/getItemText';

import { type useFieldSearch } from './useFieldSearch';

type E = SuggestFieldElement;

interface FieldPropsOptions {
  /**
   * Text, search and actions of the field.
   */
  search: ReturnType<typeof useFieldSearch>;
  /**
   * Native element of the field; null – it is not known.
   */
  native: E | null;
  /**
   * Reads from the element whether the user can edit the field.
   */
  checkEditable: () => boolean;
  /**
   * Flag, the field is a `textarea`: the arrows and Enter belong to its text
   * while the list has no options to choose from.
   */
  isMultiline: boolean;
  /**
   * Flag, the field completes the query.
   */
  isAutocompleteEnabled: boolean;
}

/**
 * Attributes and handlers that `Suggest.Field` gives to the field.
 */
type SlotProps = HTMLAttributes<HTMLElement> &
  Pick<InputHTMLAttributes<HTMLElement>, 'value' | 'autoComplete'>;

/**
 * Connects the field to the list: the text, the keys, the focus and the ARIA
 * attributes. The handlers run after the ones of the field, which can prevent
 * them.
 */
export const useFieldProps = (options: FieldPropsOptions) => {
  const { search, native, checkEditable, isMultiline, isAutocompleteEnabled } =
    options;

  const {
    text,
    isQuery,
    isWaiting,
    isShown,
    isFocusReturnRef,
    open,
    close,
    type,
    select,
    cancel,
    settle,
    leave,
    sendPending,
  } = search;

  const {
    activeIndex,
    setActiveIndex,
    list,
    listId,
    panelRef,
    scrollToOptionRef,
  } = useSuggestContext(FIELD_DISPLAY_NAME);

  const handleChange = (event: ChangeEvent<E>) => {
    if (!event.defaultPrevented) {
      const { inputType } = event.nativeEvent as InputEvent;

      type(event.target.value, inputType === 'insertLineBreak');
    }
  };

  /**
   * Flag, the field keeps the focus while the window of the browser loses it:
   * the return to the window does not open the list.
   */
  const isWindowLeftRef = useRef(false);

  const handleFocus = (event: FocusEvent<E>) => {
    const isWindowReturn = isWindowLeftRef.current;

    isWindowLeftRef.current = false;

    if (
      !event.defaultPrevented &&
      checkEditable() &&
      !isWindowReturn &&
      !isFocusReturnRef.current
    ) {
      open();
    }
  };

  const handleBlur = (event: FocusEvent<E>) => {
    if (event.target === event.target.ownerDocument.activeElement) {
      isWindowLeftRef.current = true;

      return;
    }

    if (
      !event.defaultPrevented &&
      checkEditable() &&
      !panelRef.current?.contains(event.relatedTarget)
    ) {
      leave();
    }
  };

  const handleClick = (event: MouseEvent<E>) => {
    if (!event.defaultPrevented && checkEditable()) {
      open();
    }
  };

  const hasOptions = isShown && !list.hasError && list.items.length > 0;

  const handleArrow = (event: KeyboardEvent<E>, step: 1 | -1) => {
    if (isMultiline && !hasOptions) {
      return;
    }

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
  const handleEnter = (event: KeyboardEvent<E>) => {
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
   * Flag, the last press of Enter in a `textarea` belongs to the list.
   */
  const isEnterUsedRef = useRef(false);

  /**
   * A held key goes on with what its first press did: it adds no lines after
   * a selection.
   */
  const handleMultilineEnter = (event: KeyboardEvent<E>) => {
    if (!event.repeat) {
      isEnterUsedRef.current = hasOptions;
    }

    if (!isEnterUsedRef.current) {
      return;
    }

    event.preventDefault();

    if (!event.repeat && !sendPending()) {
      select(activeIndex);
    }
  };

  /**
   * Enter with a modifier selects nothing. In a single-line field it sends
   * the form; in a `textarea` Shift+Enter breaks the line, and the consumer
   * handles the other ones.
   */
  const handleModifiedEnter = (event: KeyboardEvent<E>) => {
    if (!isMultiline) {
      leave();
    } else if (!event.shiftKey) {
      close();
    }
  };

  /**
   * The panel stands at the end of the page, so Tab goes to a control of its
   * state row by hand. Without one the list closes at once: the browser would
   * stop at the scrolled part of the list.
   */
  const handleTab = (event: KeyboardEvent<E>) => {
    const stop =
      !hasOptions && panelRef.current && getTabStops(panelRef.current)[0];

    if (stop) {
      event.preventDefault();
      stop.focus();
    } else {
      leave();
    }
  };

  const handleKeyDown = (event: KeyboardEvent<E>) => {
    if (event.defaultPrevented || !checkEditable() || isComposingKey(event)) {
      return;
    }

    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
      if (event.key === KeyboardKey.ENTER) {
        handleModifiedEnter(event);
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
        if (isMultiline) {
          handleMultilineEnter(event);
        } else {
          handleEnter(event);
        }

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

  const hasCompletion = isAutocompleteEnabled && !isMultiline;

  const completion =
    hasCompletion && activeItem && !isWaiting && (isQuery || !text)
      ? getCompletion(getItemText(activeItem), text)
      : '';

  const listProps = {
    'aria-controls': hasOptions ? listId : undefined,
    'aria-activedescendant': activeItem
      ? getOptionId(listId, activeIndex)
      : undefined,
  };

  /**
   * ARIA in HTML allows no other role on a `textarea` than its own `textbox`,
   * which has no `aria-expanded`.
   */
  const ariaProps = isMultiline
    ? {
        ...listProps,
        'aria-haspopup': 'listbox' as const,
        'aria-autocomplete': 'list' as const,
      }
    : {
        ...listProps,
        'role': 'combobox',
        'aria-expanded': hasOptions,
        'aria-autocomplete': hasCompletion
          ? ('both' as const)
          : ('list' as const),
      };

  const fieldProps: SlotProps = {
    autoComplete: 'off',
    value: text,
    ...(native ? ariaProps : {}),
    onChange: handleChange,
    onFocus: handleFocus,
    onBlur: handleBlur,
    onClick: handleClick,
    onKeyDown: handleKeyDown,
  };

  return { fieldProps, completion };
};
