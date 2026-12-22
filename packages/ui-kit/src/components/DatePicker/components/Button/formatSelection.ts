import type { Selection } from '../../DatePicker.props';

import type { DatePickerFormat } from './Button.props';

const formatDay = (date: string, format: DatePickerFormat) => {
  const [year, month, day] = date.split('-');

  switch (format) {
    case 'DD/MM/YYYY':
      return [day, month, year].join('/');
    case 'MM/DD/YYYY':
      return [month, day, year].join('/');
    case 'YYYY/MM/DD':
      return [year, month, day].join('/');
    case 'YYYY-MM-DD':
      return date;
    default:
      return [day, month, year].join('.');
  }
};

export const formatSelection = (value: Selection, format: DatePickerFormat) => {
  if (!value) {
    return '';
  }

  return typeof value === 'string'
    ? formatDay(value, format)
    : formatDay(value.start, format) + ' - ' + formatDay(value.end, format);
};
