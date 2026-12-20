import type { ComponentPropsWithoutRef } from 'react';

export type DatePickerCalendarProps = Omit<
  ComponentPropsWithoutRef<'div'>,
  'children'
> & {
  /**
   * Controls whether the visible month caption includes its year.
   */
  captionFormat?: 'month-year' | 'month';
};
