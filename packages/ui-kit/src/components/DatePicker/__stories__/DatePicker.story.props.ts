import type {
  DatePickerCalendarProps,
  DatePickerInputProps,
  DatePickerProps,
} from '..';

export type DatePickerStoryProps = DatePickerProps &
  Pick<DatePickerInputProps, 'mask'> &
  Pick<DatePickerCalendarProps, 'captionFormat'>;
