import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import type { DatePickerThemeType } from './DatePicker.themes';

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
      } & SelectionProps<string>)
    | ({
        /**
         * Selects an inclusive pair of calendar days.
         */
        mode: 'range';
      } & SelectionProps<DatePickerRange>)
  );
