import React, {
  forwardRef,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { KeyboardKey } from '@ui-kit/lib/keyboard';
import { mergeRefs } from '@ui-kit/lib/utils';

import { useCheckboxesDropdownContext } from '../../CheckboxesDropdown.context';

import { createValueDescriber } from '../../utils/createValueDescriber';

import { type ValueProps } from './Value.props';
import { type CheckboxesDropdownValueThemeType } from './Value.themes';

import s from './CheckboxesDropdownValue.module.css';

type El = HTMLButtonElement;

const DISPLAY_NAME = 'CheckboxesDropdown.Value';

const DEFAULT_MAX_VISIBLE_VALUES = 5;

export const Value = forwardRef<El, ValueProps>((props, ref) => {
  const {
    theme,
    labels,
    maxVisibleValues = DEFAULT_MAX_VISIBLE_VALUES,
    className,
    onClick,
    onKeyDown,
    ...rest
  } = props;

  const {
    value,
    selection,
    isOpened,
    isDisabled,
    onOpen,
    buttonRef,
    keepOutsideFocus,
  } = useCheckboxesDropdownContext(DISPLAY_NAME);

  const themeClassName =
    useThemeClassName<CheckboxesDropdownValueThemeType>(theme);

  const refs = useMemo(() => mergeRefs(buttonRef, ref), [buttonRef, ref]);

  const isOpenedRef = useRef(isOpened);

  /**
   * Flag, another element has the focus when the list closes, e.g. a click
   * on it has closed the list.
   */
  const isFocusTaken = useRef(false);

  /**
   * Layout effects run before the cleanups of passive effects, so the
   * cleanup below reads the state of the update that runs it. The focus is
   * read while the closed list has just left the DOM: a focus trap around
   * the dropdown moves the lost focus to itself later. In an iframe the global
   * `document` would give the iframe itself as the focused element.
   */
  useLayoutEffect(() => {
    const { activeElement, body } =
      buttonRef.current?.ownerDocument ?? document;

    isOpenedRef.current = isOpened;
    isFocusTaken.current = activeElement !== null && activeElement !== body;
  }, [buttonRef, isOpened]);

  /**
   * Returns the focus to the button after the list closes, unless the focus
   * has left the list for another element. The page stays in place: it can be
   * scrolled away from the button while the list is open.
   */
  const returnFocus = useCallback(() => {
    if (
      !isOpenedRef.current &&
      !keepOutsideFocus.current &&
      !isFocusTaken.current
    ) {
      buttonRef.current?.focus({ preventScroll: true });
    }
  }, [buttonRef, keepOutsideFocus]);

  /**
   * The focus returns in the cleanup of the open list: React runs every
   * cleanup of an update before its effects, so a list that opens in the
   * same update takes the focus after it wherever it stands in the tree.
   * StrictMode runs the cleanup of a list that stays open: the ref skips it.
   */
  useEffect(() => {
    if (isOpened) {
      return returnFocus;
    }
  }, [isOpened, returnFocus]);

  const rows = createValueDescriber(labels, maxVisibleValues)(value, selection);

  const handleClick = (event: React.MouseEvent<El>) => {
    onClick?.(event);

    if (!event.defaultPrevented) {
      onOpen(!isOpened);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<El>) => {
    onKeyDown?.(event);

    if (
      !event.defaultPrevented &&
      !isOpened &&
      event.key === KeyboardKey.ARROW_DOWN
    ) {
      event.preventDefault();
      onOpen(true);
    }
  };

  return (
    <button
      type="button"
      {...rest}
      ref={refs}
      className={cx(s.value, themeClassName, className)}
      disabled={isDisabled}
      aria-haspopup="listbox"
      aria-expanded={isOpened}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      {rows.map((row, index) => (
        <span
          /**
           * Selected values may repeat, so the position keys the row.
           */
          key={index}
          className={s.row}
          title={row.title}
        >
          {row.text}
        </span>
      ))}
    </button>
  );
});

Value.displayName = DISPLAY_NAME;
