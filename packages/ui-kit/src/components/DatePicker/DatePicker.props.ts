import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import type { DatePickerPrimaryTheme } from './DatePicker.themes';
import type { usePickerPopup } from './usePickerPopup';

export type DatePickerThemeType = typeof DatePickerPrimaryTheme;

export type DatePickerWeekStart = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface DatePickerRange {
  /**
   * First included day in YYYY-MM-DD format.
   */
  start: string;
  /**
   * Last included day in YYYY-MM-DD format.
   */
  end: string;
}

interface SelectionProps<T> {
  /**
   * Committed selection. Pass null for an empty controlled field.
   */
  value?: T | null;
  /**
   * Initial selection in uncontrolled mode.
   * @default null
   */
  defaultValue?: T | null;
  /**
   * Reports a completed selection, or null when the user clears the field.
   */
  onChange?: (value: T | null) => void;
}

export type DatePickerProps = Omit<
  ComponentPropsWithoutRef<'div'>,
  'onChange' | 'defaultValue' | 'children'
> & {
  /**
   * Theme inherited by all parts.
   */
  theme: DatePickerThemeType;
  /**
   * Language used for month names, day labels and announcements.
   */
  locale?: string;
  /**
   * Month headings from January to December. Missing entries use the locale.
   */
  monthNames?: readonly string[];
  /**
   * Weekday headings from Sunday to Saturday. Missing entries use the locale.
   */
  weekdayNames?: readonly string[];
  /**
   * First weekday, starting at zero for Sunday.
   * @default 1
   */
  weekStart?: DatePickerWeekStart;
  /**
   * Earliest selectable day, inclusive, in YYYY-MM-DD format.
   */
  minDate?: string;
  /**
   * Latest selectable day, inclusive, in YYYY-MM-DD format.
   */
  maxDate?: string;
  /**
   * Controls whether the popup is open.
   */
  isOpen?: boolean;
  /**
   * Opens the popup initially in uncontrolled mode.
   */
  isDefaultOpen?: boolean;
  /**
   * Reports a request to open or close the popup.
   */
  onOpen?: (open: boolean) => void;
  /**
   * Field, calendar and any adjacent application controls.
   */
  children: ReactNode;
} & (
    | ({
        /**
         * Selects one calendar day.
         * @default 'single'
         */
        mode?: 'single';
        /**
         * Range length applies only in range mode.
         */
        maxRangeDays?: never;
      } & SelectionProps<string>)
    | ({
        /**
         * Selects an inclusive pair of calendar days.
         */
        mode: 'range';
        /**
         * Maximum number of calendar days, counting both endpoints.
         */
        maxRangeDays?: number;
      } & SelectionProps<DatePickerRange>)
  );

export type Selection = string | DatePickerRange | null;

export interface RangeDraft {
  /**
   * Identifies the selection and popup state in which the draft started.
   */
  signature: string;
  /**
   * First day of an unfinished range, or null when no range is pending.
   */
  day: string | null;
}

export interface PickerState
  extends Pick<
    DatePickerProps,
    | 'locale'
    | 'monthNames'
    | 'weekdayNames'
    | 'minDate'
    | 'maxDate'
    | 'maxRangeDays'
  > {
  /**
   * Popup visibility, trigger and focus management shared by the parts.
   */
  popup: ReturnType<typeof usePickerPopup>;
  /**
   * Theme class applied to the root and portaled popup.
   */
  themeClass: string;
  /**
   * Whether the calendar selects a range of days.
   */
  range: boolean;
  /**
   * Committed selection, or null when the field is empty.
   */
  value: Selection;
  /**
   * First day of an unfinished range, or null when no range is pending.
   */
  pending: string | null;
  /**
   * Starts a range or clears its first day with null.
   */
  setPending: (day: string | null) => void;
  /**
   * Applies the selection and reports it to the consumer.
   */
  commit: (value: Selection) => void;
  /**
   * Resolved first weekday, from zero for Sunday to six for Saturday.
   */
  weekStart: DatePickerWeekStart;
}
