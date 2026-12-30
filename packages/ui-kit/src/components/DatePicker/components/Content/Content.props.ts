import type { ComponentPropsWithoutRef } from 'react';

import type { DatePickerContentThemeType } from './Content.themes';

/**
 * className, style, ref and native attributes target the popup surface. It has
 * `role="dialog"` unless another role is passed.
 */
export interface DatePickerContentProps
  extends ComponentPropsWithoutRef<'div'> {
  /**
   * Theme of the part.
   */
  'theme': DatePickerContentThemeType;
  /**
   * Accessible name of the dialog in the language of the application.
   */
  'aria-label': string;
}
