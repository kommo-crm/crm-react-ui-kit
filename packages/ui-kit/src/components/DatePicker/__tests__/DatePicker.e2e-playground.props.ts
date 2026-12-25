import type { Appearance } from '@ui-kit/lib/appearance';

import type {
  DatePickerCalendarProps,
  DatePickerProps,
  DatePickerValueProps,
} from '..';

export interface PlaygroundProps
  extends Partial<Pick<DatePickerProps, 'labels'>>,
    Pick<DatePickerCalendarProps, 'defaultVisibleDate'>,
    Pick<DatePickerValueProps, 'format'> {
  /**
   * Theme appearance rendered by the test playground.
   */
  appearance: Appearance;
  /**
   * Whether the example selects a date range.
   */
  isRange: boolean;
  /**
   * First weekday exercised by the keyboard navigation tests.
   */
  weekStart?: 0 | 1;
  /**
   * Whether the picker opens from a custom button.
   */
  withCustomTrigger?: boolean;
  /**
   * Whether the example limits the selectable dates.
   */
  withBounds?: boolean;
  /**
   * Whether the example starts without a selected date.
   */
  isEmpty?: boolean;
}
