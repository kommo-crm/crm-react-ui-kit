import React, {
  forwardRef,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import cx from 'classnames';

import { Input, InputLightTheme } from '@ui-kit/components/Input';
import { KeyboardKey } from '@ui-kit/lib/keyboard';
import { mergeRefs } from '@ui-kit/lib/utils';

import { fromHex, normalizeHex } from '../../color';
import { isPointerInput } from '../../inputModality';
import {
  InPickerContent,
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
  '--crm-ui-kit-input-padding-right':
    'var(--crm-ui-kit-color-picker-hex-input-horizontal-padding)',
  '--crm-ui-kit-input-height': '100%',
};

export const HexInput = forwardRef<HTMLInputElement, ColorPickerHexInputProps>(
  (props, ref) => {
    const { className, onPointerDown, onBlur, onChange, onKeyDown, ...rest } =
      props;
    const { hex, hsv, select } = usePickerColor('ColorPicker.HexInput');
    const { anchor } = usePickerPopup('ColorPicker.HexInput');
    const inPopup = useContext(InPickerContent);
    const input = useRef<HTMLInputElement>(null);
    const [draft, setDraft] = useState<string | null>(null);
    const [pointerFocus, setPointerFocus] = useState(false);
    const skipBlur = useRef(false);

    useLayoutEffect(() => {
      if (inPopup) {
        const byPointer = Boolean(
          input.current && isPointerInput(input.current.ownerDocument)
        );
        const takesFocus = !byPointer || !anchor?.matches(':read-write');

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
    useLayoutEffect(() => {
      setDraft(null);
    }, [hex]);

    const commit = () => {
      if (draft !== null) {
        const next = normalizeHex('#' + draft.replace(/^#/, ''), hex);

        if (next !== hex) {
          select(fromHex(next, hsv));
        }
      }

      setDraft(null);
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
               */
              event.preventDefault();
              setPointerFocus(true);
              input.current?.focus();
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
            skipBlur.current = false;
            setDraft(event.target.value);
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
            skipBlur.current = true;
            commit();
          }
        }}
        onBlur={(event) => {
          onBlur?.(event);
          setPointerFocus(false);

          if (!event.defaultPrevented && !skipBlur.current) {
            commit();
          }

          skipBlur.current = false;
        }}
      />
    );
  }
);
HexInput.displayName = 'ColorPicker.HexInput';
