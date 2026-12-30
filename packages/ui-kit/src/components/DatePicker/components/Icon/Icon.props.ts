import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import type { DatePickerIconThemeType } from './Icon.themes';

/**
 * className, ref and native attributes target the box around the icon, which
 * is hidden from assistive technology. The box is as high as a line of the text
 * next to it.
 */
export interface DatePickerIconProps extends ComponentPropsWithoutRef<'span'> {
  /**
   * Theme of the part.
   */
  theme: DatePickerIconThemeType;
  /**
   * Icon to show instead of the calendar icon. The element takes the size
   * from the theme.
   */
  children?: ReactNode;
}
