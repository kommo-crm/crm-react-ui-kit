import type { ComponentPropsWithoutRef } from 'react';

export type DatePickerFormat =
  | 'DD.MM.YYYY'
  | 'DD/MM/YYYY'
  | 'MM/DD/YYYY'
  | 'YYYY/MM/DD'
  | 'YYYY-MM-DD';

/**
 * className, ref and native attributes target the button. Pass `aria-label`,
 * `aria-labelledby` or a label element: an empty field has no text to name it.
 */
export interface DatePickerButtonProps
  extends Omit<
    ComponentPropsWithoutRef<'button'>,
    'type' | 'value' | 'defaultValue' | 'onChange'
  > {
  /**
   * Format used for each confirmed date.
   * @default 'DD.MM.YYYY'
   */
  format?: DatePickerFormat;
}
