import React, { forwardRef, useEffect, useMemo, useRef } from 'react';
import cx from 'classnames';

import { KeyboardKey } from '@ui-kit/lib/keyboard';
import { mergeRefs } from '@ui-kit/lib/utils';

import { useCheckboxesDropdownContext } from '../../CheckboxesDropdown.context';

import { createValueDescriber } from '../../utils/createValueDescriber';

import { type ValueProps } from './Value.props';

import s from './CheckboxesDropdownValue.module.css';

type El = HTMLButtonElement;

const DISPLAY_NAME = 'CheckboxesDropdown.Value';

const DEFAULT_MAX_VISIBLE_VALUES = 5;

export const Value = forwardRef<El, ValueProps>((props, ref) => {
  const {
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

  const refs = useMemo(() => mergeRefs(buttonRef, ref), [buttonRef, ref]);

  const wasOpenedRef = useRef(isOpened);

  /**
   * Closing the list returns the focus to the button, unless the focus
   * has left the list for another element.
   */
  useEffect(() => {
    if (wasOpenedRef.current && !isOpened && !keepOutsideFocus.current) {
      buttonRef.current?.focus();
    }

    wasOpenedRef.current = isOpened;
  }, [buttonRef, isOpened, keepOutsideFocus]);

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
      className={cx(s.value, className)}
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
