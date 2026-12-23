import type { ComponentPropsWithoutRef, ReactNode } from 'react';

/**
 * className, ref and native attributes target the box around the icon, which
 * is hidden from assistive technology.
 */
export interface DatePickerIconProps extends ComponentPropsWithoutRef<'span'> {
  /**
   * Icon to show instead of the calendar icon. An svg child takes the size of
   * the box.
   */
  children?: ReactNode;
}
