import type { ComponentPropsWithoutRef } from 'react';

import type { DatePickerContentThemeType } from './Content.themes';

/**
 * className, style, ref and native attributes target the popup surface. It has
 * `role="dialog"` and `aria-label="Calendar"` unless they are passed.
 */
export interface DatePickerContentProps
  extends ComponentPropsWithoutRef<'div'> {
  /**
   * Theme of the part.
   */
  theme: DatePickerContentThemeType;
}
