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

const FIRST_DAY = '0001-01-01';
const LAST_DAY = '9999-12-31';

/**
 * Returns the selectable interval, or null for invalid limits.
 */
export const calendarBounds = (
  minimum = FIRST_DAY,
  maximum = LAST_DAY,
  maxRangeDays?: number,
  pending?: string | null
) => {
  if (
    !isDay(minimum) ||
    !isDay(maximum) ||
    minimum > maximum ||
    (maxRangeDays !== undefined &&
      (!Number.isInteger(maxRangeDays) || maxRangeDays < 1))
  ) {
    return null;
  }

  if (
    maxRangeDays === undefined ||
    !pending ||
    pending < minimum ||
    pending > maximum
  ) {
    return { minimum, maximum };
  }

  const start = parseDay(pending).valueOf();
  const span = (maxRangeDays - 1) * 86400000;

  return {
    minimum: dayKey(
      new Date(Math.max(parseDay(minimum).valueOf(), start - span))
    ),
    maximum: dayKey(
      new Date(Math.min(parseDay(maximum).valueOf(), start + span))
    ),
  };
};
