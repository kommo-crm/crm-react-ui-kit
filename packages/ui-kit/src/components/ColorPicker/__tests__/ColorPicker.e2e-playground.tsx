import React from 'react';

import {
  ComponentPlayground,
  type ComponentPlaygroundProps,
} from '@ui-kit/tests/e2e/ComponentPlayground';

import { Button, ButtonPrimaryTheme } from '@ui-kit/components/Button';
import { Text, TextPrimaryTheme } from '@ui-kit/components/Text';

import {
  ColorPicker,
  ColorPickerPrimaryTheme,
  type ColorPickerAlign,
  type ColorPickerSide,
} from '..';

import { INLINE_ID, TRIGGER_ID, VALUE } from './ColorPicker.e2e-constants';

/**
 * Room for the popup next to the trigger: the screenshot is clipped to the playground.
 */
const POPUP_ROOM = 290;

const roomStyle = (
  side: ColorPickerSide,
  triggerTop: number | undefined
): React.CSSProperties => {
  if (triggerTop !== undefined) {
    return { paddingTop: triggerTop };
  }

  return side === 'bottom'
    ? { paddingBottom: POPUP_ROOM }
    : { paddingTop: POPUP_ROOM };
};

export interface ColorPickerPlaygroundProps {
  /**
   * Preferred side of the popup.
   */
  side?: ColorPickerSide;
  /**
   * Alignment of the popup to the trigger.
   */
  align?: ColorPickerAlign;
  /**
   * Form content placed above or below the controls.
   */
  slot?: 'before' | 'after';
  /**
   * Text of the form content; a long one wraps inside the popup.
   */
  slotText?: string;
  /**
   * Space above the trigger; undefined leaves room for the popup on its preferred side.
   */
  triggerTop?: number;
}

export const ColorPickerPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<ColorPickerPlaygroundProps>) => (
  <ComponentPlayground<ColorPickerPlaygroundProps>
    appearance={appearance}
    props={props}
  >
    {({ side = 'bottom', align = 'center', slot, slotText, triggerTop }) => (
      <div
        style={{
          width: 320,
          padding: '8px 0',
          textAlign: align === 'center' ? 'center' : 'left',
          ...roomStyle(side, triggerTop),
        }}
      >
        <ColorPicker
          theme={ColorPickerPrimaryTheme}
          defaultValue={VALUE}
          isDefaultOpen
        >
          <ColorPicker.Trigger>
            <Button id={TRIGGER_ID} type="button" theme={ButtonPrimaryTheme}>
              Accent color
            </Button>
          </ColorPicker.Trigger>
          <ColorPicker.Content
            side={side}
            align={align}
            before={
              slot === 'before' && (
                <Text theme={TextPrimaryTheme} size="l">
                  {slotText ?? 'Transparent'}
                </Text>
              )
            }
            after={
              slot === 'after' && (
                <Text theme={TextPrimaryTheme} size="l">
                  {slotText ?? 'Closed button'}
                </Text>
              )
            }
          >
            <ColorPicker.Range />
            <ColorPicker.HexInput aria-label="Hex color" />
            <ColorPicker.HueSlider />
          </ColorPicker.Content>
        </ColorPicker>
      </div>
    )}
  </ComponentPlayground>
);

export interface ColorPickerInlinePlaygroundProps {
  /**
   * Width of the parent; undefined lets the controls take their own size.
   */
  width?: number;
}

export const ColorPickerInlinePlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<ColorPickerInlinePlaygroundProps>) => (
  <ComponentPlayground<ColorPickerInlinePlaygroundProps>
    appearance={appearance}
    props={props}
  >
    {({ width }) => (
      <div style={{ padding: 20, width }}>
        <ColorPicker
          id={INLINE_ID}
          theme={ColorPickerPrimaryTheme}
          defaultValue={VALUE}
        >
          <ColorPicker.Range />
          <ColorPicker.HexInput aria-label="Hex color" />
          <ColorPicker.HueSlider />
        </ColorPicker>
      </div>
    )}
  </ComponentPlayground>
);
