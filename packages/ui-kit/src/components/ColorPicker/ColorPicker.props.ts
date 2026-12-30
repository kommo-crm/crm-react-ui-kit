import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import type { ColorPickerContentThemeType } from './components/Content/Content.themes';
import type { ColorPickerControlsThemeType } from './components/Controls/Controls.themes';

export interface ColorPickerProps
  extends Omit<ComponentPropsWithoutRef<'div'>, 'onChange' | 'defaultValue'> {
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
  onOpenChange?: (isOpen: boolean) => void;
}

/**
 * className, ref and native attributes target the button, or the child element
 * with `asChild`.
 */
export interface ColorPickerTriggerProps
  extends Omit<ComponentPropsWithoutRef<'button'>, 'type'> {
  /**
   * Applies the trigger behavior to a single child that forwards its props and ref.
   * @default false
   */
  asChild?: boolean;
}

export type ColorPickerSide = 'top' | 'bottom';
export type ColorPickerAlign = 'start' | 'center';

/**
 * className, ref and native attributes target the popup surface,
 * which holds the arrow and the children. The surface has
 * `role="dialog"` unless another role is passed.
 * The children stack in a column with no space between them:
 * the application sets the space between its content and Controls.
 */
export interface ColorPickerContentProps
  extends ComponentPropsWithoutRef<'div'> {
  /**
   * Theme of the part.
   */
  'theme': ColorPickerContentThemeType;
  /**
   * Accessible name of the dialog in the language of the application.
   */
  'aria-label': string;
  /**
   * Preferred side of the trigger.
   * @default 'bottom'
   */
  'side'?: ColorPickerSide;
  /**
   * Horizontal alignment relative to the trigger.
   * @default 'center'
   */
  'align'?: ColorPickerAlign;
}

export interface ColorPickerLabels {
  /**
   * Accessible name of the text field of the color.
   */
  input: string;
}

/**
 * className, ref and native attributes target the grid that places
 * the color area, the HEX field and the hue slider.
 */
export interface ColorPickerControlsProps
  extends Omit<
    ComponentPropsWithoutRef<'div'>,
    'children' | 'onChange' | 'defaultValue'
  > {
  /**
   * Theme of the part.
   */
  theme: ColorPickerControlsThemeType;
  /**
   * Texts of the controls in the language of the application.
   */
  labels: ColorPickerLabels;
}
