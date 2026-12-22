import type {
  DatePickerCalendarProps,
  DatePickerValueProps,
  DatePickerProps,
} from '..';

export type DatePickerStoryProps = DatePickerProps &
  Pick<DatePickerValueProps, 'format'> &
  Pick<DatePickerCalendarProps, 'captionFormat'>;
