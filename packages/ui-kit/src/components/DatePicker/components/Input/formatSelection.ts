import type { Selection } from '../../dates';

export type DatePickerMask =
  | 'DD.MM.YYYY'
  | 'DD/MM/YYYY'
  | 'MM/DD/YYYY'
  | 'YYYY/MM/DD'
  | 'YYYY-MM-DD';

function formatDay(date: string, mask: DatePickerMask) {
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
}

export function formatSelection(value: Selection, mask: DatePickerMask) {
  if (!value) {
    return '';
  }

  return typeof value === 'string'
    ? formatDay(value, mask)
    : formatDay(value.start, mask) + ' - ' + formatDay(value.end, mask);
}
