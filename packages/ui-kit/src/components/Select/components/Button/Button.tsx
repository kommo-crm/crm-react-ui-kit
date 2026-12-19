import React, { forwardRef, useCallback, useEffect, useRef } from 'react';

import {
  SelectButton,
  SelectButtonProps,
} from '@ui-kit/components/SelectButton';

import { mergeRefs } from '@ui-kit/lib/utils';

import { useSelectContext } from '../../Select.context';
import { getSelectItemTitle } from '../../Select.types';

export type ButtonProps = SelectButtonProps;

const DISPLAY_NAME = 'Select.Button';

type I = HTMLButtonElement;

export const Button = forwardRef<I, ButtonProps>((props, ref) => {
  const { theme, ...rest } = props;
  const {
    isDisabled,
    onOpen,
    isOpened,
    isInvalid,
    value,
    isFocusLeft,
    buttonRef,
  } = useSelectContext(DISPLAY_NAME);

  const selectButtonRef = useRef<HTMLButtonElement>(null);
  /**
   * Only the built-in click handler already requests the toggle.
   * A trigger with a custom handler still participates in outside dismissal.
   */
  const toggleRef = rest.onClick || rest.onToggle ? null : buttonRef;

  const handleToggle = useCallback(() => {
    onOpen(!isOpened);
  }, [onOpen, isOpened]);

  useEffect(() => {
    return () => {
      /**
       * This is necessary so that after closing the list,
       * the focus remains on the button. The focus that has left the list
       * for another element stays there.
       */
      if (isOpened && !isFocusLeft()) {
        selectButtonRef.current?.focus();
      }
    };
  }, [isOpened, isFocusLeft]);

  /**
   *  Native tooltip for the trigger reflects the currently selected item so the
   *  user can read truncated values without opening the dropdown. Consumer can
   *  still override via `title` prop on <Select.Button>.
   */
  const title = value ? getSelectItemTitle(value) : undefined;

  return (
    <SelectButton
      ref={mergeRefs(selectButtonRef, toggleRef, ref)}
      onToggle={handleToggle}
      title={title}
      theme={theme}
      isDisabled={isDisabled}
      isInvalid={isInvalid}
      {...rest}
    />
  );
});

Button.displayName = DISPLAY_NAME;
