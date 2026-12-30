import React, { useState } from 'react';

import {
  ComponentPlayground,
  type ComponentPlaygroundProps,
} from '@ui-kit/tests/e2e/ComponentPlayground';

import { Button, ButtonPrimaryTheme } from '@ui-kit/components/Button';
import { Text, TextPrimaryTheme } from '@ui-kit/components/Text';

import {
  ColorPicker,
  ColorPickerContentTheme,
  ColorPickerControlsTheme,
  type ColorPickerAlign,
  type ColorPickerSide,
} from '..';

import {
  CHANGES_ID,
  FIELD_ID,
  INLINE_ID,
  OPEN_REPORTS_ID,
  TRIGGER_ID,
  VALUE,
} from './ColorPicker.e2e-constants';

/**
 * Room for the popup next to the trigger: the screenshot is clipped to the playground.
 */
const POPUP_ROOM = 290;

const LABELS = { input: 'Color code' };

const HEX_FONT = '--crm-ui-kit-color-picker-controls-input-font';

/**
 * Theme with the HEX font the browser uses when PT Sans is missing:
 * the declared family list without PT Sans.
 */
const fallbackFontTheme = {
  ...ColorPickerControlsTheme,
  [HEX_FONT]: ColorPickerControlsTheme[HEX_FONT].replace(/"PT Sans",\s*/, ''),
};

/**
 * Replaces the PT Sans of `playwright/index.css` on every element:
 * a later rule of the same specificity wins.
 */
const FALLBACK_FONT_STYLE =
  '*, *::before, *::after { font-family: sans-serif; }';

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

/**
 * Space between the form content and Controls: Content leaves it to the application.
 */
const CONTENT_SPACING = 10;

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
   * Form content placed in Content before or after Controls.
   */
  slot?: 'before' | 'after';
  /**
   * Text of the form content;
   * a long one widens the popup, wrapping is up to the application.
   */
  slotText?: string;
  /**
   * Space above the trigger; undefined leaves room for the popup on its preferred side.
   */
  triggerTop?: number;
  /**
   * Flag, the page renders as if PT Sans failed to load.
   */
  hasFallbackFont?: boolean;
}

export const ColorPickerPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<ColorPickerPlaygroundProps>) => (
  <ComponentPlayground<ColorPickerPlaygroundProps>
    appearance={appearance}
    props={props}
  >
    {({
      side = 'bottom',
      align = 'center',
      slot,
      slotText,
      triggerTop,
      hasFallbackFont,
    }) => (
      <div
        style={{
          width: 320,
          padding: '8px 0',
          textAlign: align === 'center' ? 'center' : 'left',
          ...roomStyle(side, triggerTop),
        }}
      >
        {hasFallbackFont && <style>{FALLBACK_FONT_STYLE}</style>}
        <ColorPicker defaultValue={VALUE} isDefaultOpen>
          <ColorPicker.Trigger asChild>
            <Button id={TRIGGER_ID} type="button" theme={ButtonPrimaryTheme}>
              Accent color
            </Button>
          </ColorPicker.Trigger>
          <ColorPicker.Content
            aria-label="Accent color"
            theme={ColorPickerContentTheme}
            side={side}
            align={align}
          >
            {slot === 'before' && (
              <Text
                theme={TextPrimaryTheme}
                size="l"
                style={{ marginBottom: CONTENT_SPACING }}
              >
                {slotText ?? 'Transparent'}
              </Text>
            )}
            <ColorPicker.Controls
              theme={
                hasFallbackFont ? fallbackFontTheme : ColorPickerControlsTheme
              }
              labels={LABELS}
            />
            {slot === 'after' && (
              <Text
                theme={TextPrimaryTheme}
                size="l"
                style={{ marginTop: CONTENT_SPACING }}
              >
                {slotText ?? 'Closed button'}
              </Text>
            )}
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
  /**
   * Initial color; undefined starts from the common test value.
   */
  value?: string;
  /**
   * Flag, the page is taller than the viewport and scrolls.
   */
  isScrollable?: boolean;
}

/**
 * Inline picker that writes each reported color into a hidden node:
 * a test reads the reports from the page.
 */
const InlinePicker = ({
  width,
  value,
  isScrollable,
}: ColorPickerInlinePlaygroundProps) => {
  const [changes, setChanges] = useState<string[]>([]);

  return (
    <div style={{ padding: 20, width }}>
      <ColorPicker
        id={INLINE_ID}
        defaultValue={value ?? VALUE}
        onChange={(next) => setChanges((list) => [...list, next])}
      >
        <ColorPicker.Controls
          theme={ColorPickerControlsTheme}
          labels={LABELS}
        />
      </ColorPicker>
      <output id={CHANGES_ID} hidden>
        {changes.join(' ')}
      </output>
      {isScrollable && <div style={{ height: '200vh' }} />}
    </div>
  );
};

export const ColorPickerInlinePlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<ColorPickerInlinePlaygroundProps>) => (
  <ComponentPlayground<ColorPickerInlinePlaygroundProps>
    appearance={appearance}
    props={props}
  >
    {(itemProps) => <InlinePicker {...itemProps} />}
  </ComponentPlayground>
);

/**
 * Owner of the open state with an editable field as the trigger.
 * Writes each `onOpenChange` report into a node: a test reads them from the page.
 */
const FieldPicker = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [reports, setReports] = useState<boolean[]>([]);

  return (
    <div style={{ width: 320, padding: '8px 0', paddingBottom: POPUP_ROOM }}>
      <ColorPicker
        defaultValue={VALUE}
        isOpen={isOpen}
        onOpenChange={(next) => {
          setReports((list) => [...list, next]);
          setIsOpen(next);
        }}
      >
        <ColorPicker.Trigger asChild>
          <input id={FIELD_ID} aria-label="Color name" defaultValue="Accent" />
        </ColorPicker.Trigger>
        <ColorPicker.Content
          aria-label="Accent color"
          theme={ColorPickerContentTheme}
        >
          <ColorPicker.Controls
            theme={ColorPickerControlsTheme}
            labels={LABELS}
          />
        </ColorPicker.Content>
      </ColorPicker>
      <output id={OPEN_REPORTS_ID}>{reports.join(' ')}</output>
    </div>
  );
};

export const ColorPickerFieldPlaygroundItem = ({
  appearance,
}: ComponentPlaygroundProps<object>) => (
  <ComponentPlayground<object> appearance={appearance} props={{}}>
    {() => <FieldPicker />}
  </ComponentPlayground>
);
