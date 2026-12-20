import type { DatePickerRange } from './DatePicker.props';

export type Selection = string | DatePickerRange | null;

export const parseDay = (day: string) => new Date(day + 'T12:00:00.000Z');

export const dayKey = (date: Date) => date.toISOString().split('T')[0];

export const todayKey = () => {
  const now = new Date();

  return [
    String(now.getFullYear()).padStart(4, '0'),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-');
};

export const isDay = (key: unknown): key is string => {
  if (
    typeof key !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(key) ||
    key.startsWith('0000')
  ) {
    return false;
  }

  const date = parseDay(key);

  return Number.isFinite(date.getTime()) && dayKey(date) === key;
};

export const isRange = (
  value: Selection | undefined
): value is DatePickerRange =>
  !!value &&
  typeof value === 'object' &&
  isDay(value.start) &&
  isDay(value.end) &&
  value.start <= value.end;

export const formatSelection = (value: Selection) => {
  if (!value) {
    return '';
  }

  const days = typeof value === 'string' ? [value] : [value.start, value.end];

  return days.map((day) => day.split('-').reverse().join('.')).join(' - ');
};

export const parseSelection = (
  text: string,
  range: boolean
): Selection | undefined => {
  if (!text.trim()) {
    return null;
  }

  const parts = text.trim().split(/\s+-\s+/);

  if (!parts.every((part) => /^\d{2}\.\d{2}\.\d{4}$/.test(part))) {
    return undefined;
  }

  const days = parts.map((part) => part.split('.').reverse().join('-'));

  if (days.length !== (range ? 2 : 1) || !days.every(isDay)) {
    return undefined;
  }

  if (!range) {
    return days[0];
  }

  const [start, end] = days.sort();

  return { start, end };
};

export const offsetDay = (key: string, count: number) => {
  const date = parseDay(key);

  date.setUTCDate(date.getUTCDate() + count);

  return dayKey(date);
};

export const offsetMonth = (key: string, count: number) => {
  const date = parseDay(key);
  const day = date.getUTCDate();

  date.setUTCMonth(date.getUTCMonth() + count, 1);
  const last = new Date(date);

  last.setUTCMonth(last.getUTCMonth() + 1, 0);
  date.setUTCDate(Math.min(day, last.getUTCDate()));

  return dayKey(date);
};
