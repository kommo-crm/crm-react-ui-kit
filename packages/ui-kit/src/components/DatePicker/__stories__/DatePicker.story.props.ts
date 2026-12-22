import type {
  DatePickerCalendarProps,
  DatePickerButtonProps,
  DatePickerProps,
} from '..';

export type DatePickerStoryProps = DatePickerProps &
  Pick<DatePickerButtonProps, 'format'> &
  Pick<DatePickerCalendarProps, 'captionFormat'>;
