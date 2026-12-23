import type { ComponentPropsWithoutRef } from 'react';

/**
 * className, ref and native attributes target the calendar box, which holds
 * the caption and the day grid. The grid handles its keys before `onKeyDown`:
 * to cancel a key of the calendar, prevent its default in `onKeyDownCapture`.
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
  /**
   * Day to open on while nothing is selected, in YYYY-MM-DD format. Sets the
   * visible month and the day that takes focus, without selecting it. A day
   * outside the limits gives way to the nearest available one. Read when the
   * calendar mounts, for a popup on every opening, and when the value is reset
   * to null.
   * @default today
   */
  defaultVisibleDate?: string;
};
