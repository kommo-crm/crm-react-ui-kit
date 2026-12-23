import type { ComponentPropsWithoutRef, ReactElement, ReactNode } from 'react';
import type { Slot } from '@radix-ui/react-slot';

import type { ColorPickerThemeType } from './ColorPicker.themes';

export interface ColorPickerProps
  extends Omit<ComponentPropsWithoutRef<'div'>, 'onChange' | 'defaultValue'> {
  /**
   * Theme shared by the controls and portalled popup.
   */
  theme: ColorPickerThemeType;
  /**
   * Trigger and Content, or Controls inline.
   */
  children: ReactNode;
  /**
   * Controlled six-digit RGB color with a leading hash; any other string shows white.
   * Passing it at mount makes the color controlled for the lifetime of the picker.
   */
  value?: string;
  /**
   * Initial uncontrolled RGB color.
   * @default '#ffffff'
   */
  defaultValue?: string;
  /**
   * Reports user changes as lowercase six-digit HEX with a leading hash.
   */
  onChange?: (value: string) => void;
  /**
   * Flag, the popup is open; controlled.
   * Passing it at mount makes the visibility controlled for the lifetime of the picker.
   */
  isOpen?: boolean;
  /**
   * Flag, the popup is open at mount; uncontrolled.
   * @default false
   */
  isDefaultOpen?: boolean;
  /**
   * Reports a request to change popup visibility.
   */
  onOpen?: (isOpen: boolean) => void;
}

export interface ColorPickerTriggerProps
  extends Omit<ComponentPropsWithoutRef<typeof Slot>, 'children'> {
  /**
   * One focusable element that forwards its ref and event handlers.
   */
  children: ReactElement;
}

export type ColorPickerSide = 'top' | 'bottom';
export type ColorPickerAlign = 'start' | 'center';

/**
 * className, ref and native attributes target the popup surface,
 * which holds the arrow and the children. The surface has
 * `role="dialog"` and `aria-label="Color picker"` unless they are passed.
 */
export interface ColorPickerContentProps
  extends ComponentPropsWithoutRef<'div'> {
  /**
   * Preferred side of the trigger.
   * @default 'bottom'
   */
  side?: ColorPickerSide;
  /**
   * Horizontal alignment relative to the trigger.
   * @default 'center'
   */
  align?: ColorPickerAlign;
}

/**
 * className, ref and native attributes target the grid
 * that places Range, HexInput and HueSlider.
 */
export interface ColorPickerControlsProps
  extends ComponentPropsWithoutRef<'div'> {
  /**
   * Range, HexInput and HueSlider.
   */
  children: ReactNode;
}

/**
 * className, ref and native attributes target the control box;
 * the marker inside is decorative.
 */
export type ColorPickerRangeProps = Omit<
  ComponentPropsWithoutRef<'div'>,
  'children'
>;
/**
 * className, ref and native attributes target the slider box;
 * the track and the marker inside are decorative.
 */
export type ColorPickerHueSliderProps = ColorPickerRangeProps;

/**
 * className styles the wrapper. The ref and native attributes target the text input.
 * The input has `aria-label="Hex color"` unless a label is passed.
 */
export type ColorPickerHexInputProps = Omit<
  ComponentPropsWithoutRef<'input'>,
  'value' | 'defaultValue' | 'type' | 'children'
>;
