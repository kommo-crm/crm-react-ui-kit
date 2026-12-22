import type { ComponentPropsWithoutRef } from 'react';

/**
 * className, ref and native attributes target the calendar box, which holds
 * the caption and the day grid.
 */
export type DatePickerCalendarProps = Omit<
  ComponentPropsWithoutRef<'div'>,
  'children'
> & {
  /**
   * Controls whether the visible month caption includes its year.
   * @default 'month-year'
   */
  captionFormat?: 'month-year' | 'month';
};
