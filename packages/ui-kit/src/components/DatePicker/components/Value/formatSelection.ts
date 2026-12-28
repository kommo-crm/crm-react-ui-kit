import type { Selection } from '../../DatePicker.props';

import type { DatePickerFormat } from './Value.props';

const formatDay = (date: string, format: DatePickerFormat): string => {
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
    case 'DD.MM.YYYY':
      return [day, month, year].join('.');
    default:
      format satisfies never;

      /**
       * A string from untyped code gets the default format.
       */
      return formatDay(date, 'DD.MM.YYYY');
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
