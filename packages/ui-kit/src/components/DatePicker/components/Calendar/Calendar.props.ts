import type { ComponentPropsWithoutRef } from 'react';

import type {
  DatePickerLabels,
  DatePickerWeekStart,
} from '../../DatePicker.props';

import type { DatePickerCalendarThemeType } from './Calendar.themes';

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
   * Theme of the part.
   */
  theme: DatePickerCalendarThemeType;
  /**
   * Texts of the calendar in the language of the application.
   */
  labels: DatePickerLabels;
  /**
   * First weekday, starting at zero for Sunday.
   * @default 1
   */
  weekStart?: DatePickerWeekStart;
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
  /**
   * Reports the month on screen in YYYY-MM format, for example to load data
   * for its days. Runs when the calendar mounts, for a popup on every opening,
   * and whenever another month is shown: by an arrow, a key, a new value or
   * new limits.
   */
  onVisibleMonthChange?: (month: string) => void;
};
