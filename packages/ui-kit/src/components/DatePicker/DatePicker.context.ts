import { createContext } from 'react';

import { createComponentContext } from '@ui-kit/lib/react/createComponentContext';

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
  text: string;
  setText: (text: string | null) => void;
  applyText: () => void;
}

export const [DatePickerProvider, useDatePicker] =
  createComponentContext<PickerState>('DatePicker');

export const InDatePickerPopup = createContext(false);
