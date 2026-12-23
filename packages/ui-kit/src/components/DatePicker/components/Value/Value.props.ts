import type { ComponentPropsWithoutRef, ReactNode } from 'react';

export type DatePickerFormat =
  | 'DD.MM.YYYY'
  | 'DD/MM/YYYY'
  | 'MM/DD/YYYY'
  | 'YYYY/MM/DD'
  | 'YYYY-MM-DD';

/**
 * className, ref and native attributes target the text element.
 * `DatePicker.Button` sets its `id` to describe itself with the text.
 */
export interface DatePickerValueProps
  extends Omit<ComponentPropsWithoutRef<'span'>, 'id'> {
  /**
   * Format of the selected date and of both ends of a range.
   * @default 'DD.MM.YYYY'
   */
  format?: DatePickerFormat;
  /**
   * Text to show instead of the formatted selection.
   */
  children?: ReactNode;
}
