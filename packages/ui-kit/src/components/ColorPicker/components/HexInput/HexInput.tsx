import React, { useLayoutEffect, useRef, useState } from 'react';
import cx from 'classnames';

import { Input, InputLightTheme } from '@ui-kit/components/Input';
import { KeyboardKey } from '@ui-kit/lib/keyboard';

import { fromHex, normalizeHex } from '../../color';
import { isEditable, isPointerInput } from '../../inputModality';
import {
  usePickerContent,
  usePickerColor,
  usePickerPopup,
} from '../../ColorPicker.context';

import s from '../../ColorPicker.styles';

const inputTheme = {
  ...InputLightTheme,
  '--crm-ui-kit-input-border-width': '0px',
  '--crm-ui-kit-input-border-radius': '0',
  '--crm-ui-kit-input-before-min-width': '0',
  '--crm-ui-kit-input-color':
    'var(--crm-ui-kit-color-picker-controls-input-color)',
  '--crm-ui-kit-input-background-color':
    'var(--crm-ui-kit-color-picker-controls-input-background-color)',
  '--crm-ui-kit-input-height': '100%',
};

interface HexInputProps {
  label: string;
}

export const HexInput = ({ label }: HexInputProps) => {
  const { hex, hsv, begin, select } = usePickerColor('ColorPicker.Controls');
  const { anchor } = usePickerPopup('ColorPicker.Controls');
  const { inContent: inPopup } = usePickerContent('ColorPicker.Controls');
  const input = useRef<HTMLInputElement>(null);
  /**
   * Typed text with the color it was typed over; a new color drops it.
   */
  const [typed, setTyped] = useState<{ base: string; text: string } | null>(
    null
  );
  const draft = typed?.base === hex ? typed.text : null;
  const [pointerFocus, setPointerFocus] = useState(false);

  useLayoutEffect(() => {
    if (inPopup) {
      const byPointer = Boolean(
        input.current && isPointerInput(input.current.ownerDocument)
      );
      const takesFocus = !byPointer || !isEditable(anchor);

      /**
       * Marks only a focus this effect gives itself: Tab from an editable
       * trigger reaches the field later and shows the keyboard outline.
       */
      setPointerFocus(takesFocus && byPointer);

      if (takesFocus) {
        input.current?.focus({ preventScroll: true });
      }
    }
  }, [anchor, inPopup]);

  const commit = () => {
    if (draft !== null) {
      const next = normalizeHex('#' + draft.replace(/^#/, ''), hex);

      if (next !== hex) {
        begin();
        select(fromHex(next, hsv));
      }
    }

    setTyped(null);
  };

  return (
    <Input
      aria-label={label}
      ref={input}
      type="text"
      autoComplete="off"
      theme={inputTheme}
      className={cx(s.hex, pointerFocus && s.pointerFocus)}
      before={
        <span
          className={s.prefix}
          aria-hidden="true"
          onMouseDown={(event) => {
            /**
             * Keeps the focus in the field: a blur would commit the draft.
             * A click on the prefix of an unfocused field reaches Input,
             * which focuses its text input.
             */
            event.preventDefault();
            setPointerFocus(true);
          }}
        >
          #
        </span>
      }
      value={draft ?? hex.slice(1)}
      onPointerDown={() => setPointerFocus(true)}
      onChange={(event) => setTyped({ base: hex, text: event.target.value })}
      onKeyDown={(event) => {
        const { isComposing, keyCode } = event.nativeEvent;

        /**
         * Safari confirms a composition with keyCode 229 and isComposing false.
         */
        if (
          event.key === KeyboardKey.ENTER &&
          !isComposing &&
          keyCode !== 229
        ) {
          event.preventDefault();
          commit();
        }
      }}
      onBlur={() => {
        setPointerFocus(false);
        commit();
      }}
    />
  );
};
