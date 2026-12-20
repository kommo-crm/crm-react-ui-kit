import type { Selection } from '../../DatePicker.props';

import type { DatePickerMask } from './Input.props';

const formatDay = (date: string, mask: DatePickerMask) => {
  const [year, month, day] = date.split('-');

  switch (mask) {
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

export const formatSelection = (value: Selection, mask: DatePickerMask) => {
  if (!value) {
    return '';
  }

  return typeof value === 'string'
    ? formatDay(value, mask)
    : formatDay(value.start, mask) + ' - ' + formatDay(value.end, mask);
};
