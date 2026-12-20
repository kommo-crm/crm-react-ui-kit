import type { ComponentPropsWithoutRef } from 'react';

export type DatePickerMask =
  | 'DD.MM.YYYY'
  | 'DD/MM/YYYY'
  | 'MM/DD/YYYY'
  | 'YYYY/MM/DD'
  | 'YYYY-MM-DD';

export interface DatePickerInputProps
  extends Omit<
    ComponentPropsWithoutRef<'button'>,
    'type' | 'value' | 'defaultValue' | 'onChange'
  > {
  /**
   * Format used for each confirmed date.
   * @default 'DD.MM.YYYY'
   */
  mask?: DatePickerMask;
}
