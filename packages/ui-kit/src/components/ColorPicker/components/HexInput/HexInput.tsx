import React, {
  forwardRef,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import cx from 'classnames';

import { Input, InputLightTheme } from '@ui-kit/components/Input';
import { mergeRefs } from '@ui-kit/lib/utils';

import { fromHex } from '../../color';
import { InPickerContent, usePicker } from '../../ColorPicker.context';
import type { ColorPickerHexInputProps } from '../../ColorPicker.props';

import s from '../../ColorPicker.styles';

const inputTheme = {
  ...InputLightTheme,
  '--crm-ui-kit-input-width': '100%',
  '--crm-ui-kit-input-border-width': '0px',
  '--crm-ui-kit-input-border-radius': '0',
  '--crm-ui-kit-input-border-top': '0',
  '--crm-ui-kit-input-border-bottom': '0',
  '--crm-ui-kit-input-border-left': '0',
  '--crm-ui-kit-input-border-right': '0',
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
    const { hex, hsv, select, anchor, pointerOpening } = usePicker(
      'ColorPicker.HexInput'
    );
    const inPopup = useContext(InPickerContent);
    const input = useRef<HTMLInputElement>(null);
    const mergedRef = useMemo(() => mergeRefs(input, ref), [ref]);
    const [draft, setDraft] = useState<string | null>(null);
    const [pointerFocus, setPointerFocus] = useState(false);
    const skipBlur = useRef(false);

    useLayoutEffect(() => {
      if (inPopup) {
        setPointerFocus(pointerOpening.current);

        if (!pointerOpening.current || !anchor?.matches(':read-write')) {
          input.current?.focus({ preventScroll: true });
        }
      }
    }, [anchor, inPopup, pointerOpening]);
    useLayoutEffect(() => {
      setDraft(null);
    }, [hex]);

    const commit = () => {
      if (draft !== null && /^#?[\da-f]{6}$/i.test(draft)) {
        const next = '#' + draft.replace(/^#/, '').toLowerCase();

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
        ref={mergedRef}
        type="text"
        theme={inputTheme}
        className={cx(s.hex, pointerFocus && s.pointerFocus, className)}
        before={
          <span
            className={s.prefix}
            aria-hidden="true"
            onPointerDown={() => setPointerFocus(true)}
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
            event.key === 'Enter' &&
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
