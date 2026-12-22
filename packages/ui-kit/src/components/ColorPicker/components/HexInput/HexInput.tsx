import React, { forwardRef, useLayoutEffect, useRef, useState } from 'react';
import cx from 'classnames';

import { Input, InputLightTheme } from '@ui-kit/components/Input';
import { KeyboardKey } from '@ui-kit/lib/keyboard';
import { mergeRefs } from '@ui-kit/lib/utils';

import { fromHex, normalizeHex } from '../../color';
import { isEditable, isPointerInput } from '../../inputModality';
import {
  usePickerContent,
  usePickerColor,
  usePickerPopup,
} from '../../ColorPicker.context';
import type { ColorPickerHexInputProps } from '../../ColorPicker.props';

import s from '../../ColorPicker.styles';

const inputTheme = {
  ...InputLightTheme,
  '--crm-ui-kit-input-border-width': '0px',
  '--crm-ui-kit-input-border-radius': '0',
  '--crm-ui-kit-input-before-min-width': '0',
  '--crm-ui-kit-input-color': 'var(--crm-ui-kit-color-picker-hex-input-color)',
  '--crm-ui-kit-input-background-color':
    'var(--crm-ui-kit-color-picker-hex-input-background-color)',
  '--crm-ui-kit-input-height': '100%',
};

export const HexInput = forwardRef<HTMLInputElement, ColorPickerHexInputProps>(
  (props, ref) => {
    const { className, onPointerDown, onBlur, onChange, onKeyDown, ...rest } =
      props;
    const { hex, hsv, begin, select } = usePickerColor('ColorPicker.HexInput');
    const { anchor } = usePickerPopup('ColorPicker.HexInput');
    const { inContent: inPopup } = usePickerContent('ColorPicker.HexInput');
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
        aria-label="Hex color"
        {...rest}
        ref={mergeRefs(input, ref)}
        type="text"
        theme={inputTheme}
        className={cx(s.hex, pointerFocus && s.pointerFocus, className)}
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
        onPointerDown={(event) => {
          onPointerDown?.(event);

          if (!event.defaultPrevented) {
            setPointerFocus(true);
          }
        }}
        onChange={(event) => {
          onChange?.(event);

          if (!event.defaultPrevented) {
            setTyped({ base: hex, text: event.target.value });
          }
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);

          if (
            !event.defaultPrevented &&
            event.key === KeyboardKey.ENTER &&
            !event.nativeEvent.isComposing
          ) {
            event.preventDefault();
            commit();
          }
        }}
        onBlur={(event) => {
          onBlur?.(event);
          setPointerFocus(false);

          if (!event.defaultPrevented) {
            commit();
          }
        }}
      />
    );
  }
);
HexInput.displayName = 'ColorPicker.HexInput';
