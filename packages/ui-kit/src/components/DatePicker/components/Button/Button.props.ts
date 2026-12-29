import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import type { DatePickerButtonThemeType } from './Button.themes';

/**
 * className, ref and native attributes target the button. Pass `aria-label`,
 * `aria-labelledby` or a label element: an empty field has no text to name it.
 */
export interface DatePickerButtonProps
  extends Omit<
    ComponentPropsWithoutRef<'button'>,
    'type' | 'value' | 'defaultValue' | 'onChange' | 'children'
  > {
  /**
   * Theme of the part.
   */
  theme: DatePickerButtonThemeType;
  /**
   * Content of the field, typically `DatePicker.Icon` and `DatePicker.Value`.
   * Put your own text into `DatePicker.Value`: the text of this part describes
   * a field that has an accessible name of its own.
   */
  children: ReactNode;
}
