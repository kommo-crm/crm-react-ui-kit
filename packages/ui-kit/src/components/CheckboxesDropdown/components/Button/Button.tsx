import React, { forwardRef, useEffect, useMemo, useRef } from 'react';
import cx from 'classnames';

import { KeyboardKey } from '@ui-kit/lib/keyboard';
import { mergeRefs } from '@ui-kit/lib/utils';

import { useCheckboxesDropdownContext } from '../../CheckboxesDropdown.context';

import { type ButtonProps } from './Button.props';

import s from './CheckboxesDropdownButton.module.css';

type El = HTMLButtonElement;

const DISPLAY_NAME = 'CheckboxesDropdown.Button';

export const Button = forwardRef<El, ButtonProps>((props, ref) => {
  const {
    className,
    children,
    onClick,
    onKeyDown,
    'aria-describedby': describedBy,
    ...rest
  } = props;

  const { isOpened, isDisabled, onOpen, buttonRef, keepOutsideFocus, errorId } =
    useCheckboxesDropdownContext(DISPLAY_NAME);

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
      className={cx(s.button, className)}
      disabled={isDisabled}
      aria-haspopup="listbox"
      aria-expanded={isOpened}
      aria-describedby={cx(errorId, describedBy) || undefined}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      {children}
    </button>
  );
});

Button.displayName = DISPLAY_NAME;
