import React, {
  forwardRef,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
} from 'react';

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
    buttonRef,
    keepOutsideFocus,
  } = useSelectContext(DISPLAY_NAME);

  const handleToggle = useCallback(() => {
    onOpen(!isOpened);
  }, [isOpened, onOpen]);

  /**
   * Flag, another element has the focus when the list closes, e.g. a click
   * on it has closed the list.
   */
  const isFocusTaken = useRef(false);

  /**
   * Reads the focus while the closed list has just left the DOM: a focus trap
   * around the Select moves the lost focus to itself later. In an iframe
   * the global `document` would give the iframe itself as the focused element.
   */
  useLayoutEffect(() => {
    const { activeElement, body } =
      buttonRef.current?.ownerDocument ?? document;

    isFocusTaken.current =
      !isOpened && activeElement !== null && activeElement !== body;
  }, [buttonRef, isOpened]);

  useEffect(() => {
    return () => {
      /**
       * This is necessary so that after closing the list,
       * the focus remains on the button.
       */
      if (isOpened && !keepOutsideFocus.current && !isFocusTaken.current) {
        /**
         * The page can be scrolled away from the button while the list is open.
         */
        buttonRef.current?.focus({ preventScroll: true });
      }
    };
  }, [buttonRef, isOpened, keepOutsideFocus]);

  /**
   *  Native tooltip for the trigger reflects the currently selected item so the
   *  user can read truncated values without opening the dropdown. Consumer can
   *  still override via `title` prop on <Select.Button>.
   */
  const title = value ? getSelectItemTitle(value) : undefined;

  return (
    <SelectButton
      ref={mergeRefs(buttonRef, ref)}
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
