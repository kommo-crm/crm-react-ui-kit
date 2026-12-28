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

export interface DatePickerLabels {
  /**
   * Twelve month names from January to December for the calendar caption.
   */
  months: readonly string[];
  /**
   * Seven short weekday names from Sunday to Saturday, whatever the `weekStart`.
   */
  weekdays: readonly string[];
  /**
   * Accessible name of the button that shows the previous month.
   */
  previousMonth: string;
  /**
   * Accessible name of the button that shows the next month.
   */
  nextMonth: string;
}

interface SelectionProps<T> {
  /**
   * Committed selection. Pass null for an empty controlled field. An
   * impossible date or a range that ends before it starts counts as empty.
   */
  value?: T | null;
  /**
   * Initial selection in uncontrolled mode.
   * @default null
   */
  defaultValue?: T | null;
  /**
   * Reports a completed selection. The type includes null, but no built-in
   * control clears the value: to clear it, pass null as `value`.
   */
  onChange?: (value: T | null) => void;
}

/**
 * className, ref and native attributes target the root div, which wraps the
 * trigger or the inline calendar. The popup is rendered outside of it.
 */
export type DatePickerProps = Omit<
  ComponentPropsWithoutRef<'div'>,
  'onChange' | 'defaultValue' | 'children'
> & {
  /**
   * Theme inherited by all parts.
   */
  theme: DatePickerThemeType;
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
   * Earliest selectable day, inclusive, in YYYY-MM-DD format. No day can be
   * selected when the date is impossible or later than `maxDate`.
   */
  minDate?: string;
  /**
   * Latest selectable day, inclusive, in YYYY-MM-DD format. No day can be
   * selected when the date is impossible or earlier than `minDate`.
   */
  maxDate?: string;
  /**
   * Controls whether the popup is open.
   */
  isOpen?: boolean;
  /**
   * Opens the popup initially in uncontrolled mode.
   * @default false
   */
  isDefaultOpen?: boolean;
  /**
   * Reports a request to open or close the popup.
   */
  onOpenChange?: (isOpen: boolean) => void;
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
         * Maximum number of calendar days, counting both endpoints. A whole
         * number from one: no day can be selected with any other value.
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
    'labels' | 'minDate' | 'maxDate' | 'maxRangeDays'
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
  commit: (value: string | DatePickerRange) => void;
  /**
   * Resolved first weekday, from zero for Sunday to six for Saturday.
   */
  weekStart: DatePickerWeekStart;
}
