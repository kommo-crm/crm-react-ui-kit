import { createContext } from 'react';

import { createComponentContext } from '@ui-kit/lib/react/createComponentContext';

import type { DatePickerWeekStart } from './DatePicker.props';
import type { usePickerPopup } from './usePickerPopup';
import type { Selection } from './dates';

interface PickerState {
  popup: ReturnType<typeof usePickerPopup>;
  themeClass: string;
  range: boolean;
  value: Selection;
  pending: string | null;
  setPending: (day: string | null) => void;
  commit: (value: Selection) => void;
  locale?: string;
  /**
   * Month names indexed from January.
   */
  monthNames?: readonly string[];
  /**
   * Weekday headings indexed from Sunday.
   */
  weekdayNames?: readonly string[];
  weekStart: DatePickerWeekStart;
  minDate?: string;
  maxDate?: string;
  maxRangeDays?: number;
}

export const [DatePickerProvider, useDatePicker] =
  createComponentContext<PickerState>('DatePicker');

export const InDatePickerPopup = createContext(false);
