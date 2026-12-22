import type { ComponentPropsWithoutRef, ReactNode } from 'react';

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
   * Content of the field, typically `DatePicker.Icon` and `DatePicker.Value`.
   */
  children: ReactNode;
}
