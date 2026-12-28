import { createContext } from 'react';

import { createComponentContext } from '@ui-kit/lib/react/createComponentContext';

import type { PickerState } from './DatePicker.props';

export const [DatePickerProvider, useDatePicker] =
  createComponentContext<PickerState>('DatePicker');

export const InDatePickerContent = createContext(false);

/**
 * Id that `DatePicker.Button` gives to the value inside it.
 */
export const ButtonValueId = createContext<string | undefined>(undefined);
