import React, {
  forwardRef,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import cx from 'classnames';

import type { DatePickerWeekStart } from '../../DatePicker.props';
import { InDatePickerPopup, useDatePicker } from '../../DatePicker.context';
import {
  calendarBounds,
  isDay,
  offsetDay,
  offsetMonth,
  parseDay,
  todayKey,
} from '../../dates';

import type { DatePickerCalendarProps } from './Calendar.props';

import s from './DatePickerCalendar.module.css';

const DEFAULT_MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const DEFAULT_WEEKDAY_NAMES = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

const DISPLAY_NAME = 'DatePicker.Calendar';

const keyboardTarget = (
  day: string,
  key: string,
  weekStart: DatePickerWeekStart
) => {
  const weekday = (parseDay(day).getUTCDay() + 7 - weekStart) % 7;

  switch (key) {
    case 'ArrowRight':
      return offsetDay(day, 1);
    case 'ArrowLeft':
      return offsetDay(day, -1);
    case 'ArrowDown':
      return offsetDay(day, 7);
    case 'ArrowUp':
      return offsetDay(day, -7);
    case 'Home':
      return offsetDay(day, -weekday);
    case 'End':
      return offsetDay(day, 6 - weekday);
    case 'PageUp':
      return offsetMonth(day, -1);
    case 'PageDown':
      return offsetMonth(day, 1);
    default:
      return undefined;
  }
};

export const Calendar = forwardRef<HTMLDivElement, DatePickerCalendarProps>(
  ({ className, captionFormat = 'month-year', ...props }, ref) => {
    const inPopup = useContext(InDatePickerPopup);
    const {
      range,
      value,
      pending,
      setPending,
      commit,
      popup,
      minDate,
      maxDate,
      maxRangeDays,
      monthNames,
      weekdayNames,
      weekStart,
    } = useDatePicker(DISPLAY_NAME);
    const start = typeof value === 'string' ? value : value?.start;
    const end = typeof value === 'string' ? value : value?.end;
    const signature = [range, start, end].join(':');
    const today = todayKey();
    const bounds = calendarBounds(
      minDate,
      maxDate,
      range ? maxRangeDays : undefined,
      pending
    );

    const clamp = (day: string) => {
      if (!bounds) {
        return day;
      }

      if (day < bounds.minimum) {
        return bounds.minimum;
      }

      if (day > bounds.maximum) {
        return bounds.maximum;
      }

      return day;
    };

    const [cursor, setCursor] = useState(start ?? today);
    const [previous, setPrevious] = useState(signature);

    const active = clamp(cursor);

    if (active !== cursor) {
      setCursor(active);
    }

    if (previous !== signature) {
      setPrevious(signature);

      if (active !== start && active !== end) {
        setCursor(clamp(start ?? today));
      }
    }

    const first = active.slice(0, 7) + '-01';
    const firstCell = offsetDay(
      first,
      -((parseDay(first).getUTCDay() + 7 - weekStart) % 7)
    );
    const caption = useId();
    const grid = useRef<HTMLDivElement>(null);
    const restoreFocus = useRef(false);
    const monthIndex = parseDay(first).getUTCMonth();
    const monthName =
      monthNames?.[monthIndex] || DEFAULT_MONTH_NAMES[monthIndex];
    const monthAndYear = `${monthName} ${first.slice(0, 4)}`;
    const weekdays = DEFAULT_WEEKDAY_NAMES.map((_, column) => {
      const index = (weekStart + column) % 7;

      return weekdayNames?.[index] || DEFAULT_WEEKDAY_NAMES[index];
    });

    const hasAvailableDates = Boolean(bounds);

    useLayoutEffect(() => {
      const container = grid.current;

      if (restoreFocus.current && container) {
        const day = container.querySelector<HTMLButtonElement>(
          'button[tabindex="0"]'
        );

        (day ?? container).focus();
      }
    }, [active, weekStart, hasAvailableDates]);

    useLayoutEffect(() => {
      if (
        pending &&
        (!bounds || pending < bounds.minimum || pending > bounds.maximum)
      ) {
        setPending(null);
      }
    }, [pending, bounds, setPending]);

    const select = (day: string) => {
      setCursor(day);

      if (!range) {
        commit(day);

        if (inPopup) {
          popup.request(false, true);
        }

        return;
      }

      if (!pending) {
        setPending(day);

        return;
      }

      const [from, to] = [pending, day].sort();

      commit({ start: from, end: to });

      if (inPopup) {
        popup.request(false, true);
      }
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.defaultPrevented) {
        return;
      }

      if (event.key === 'Escape' && pending && !inPopup) {
        event.preventDefault();
        setPending(null);

        return;
      }

      const target = event.target;

      if (
        !(target instanceof HTMLButtonElement) ||
        !isDay(target.dataset.day)
      ) {
        return;
      }

      const next = keyboardTarget(target.dataset.day, event.key, weekStart);

      if (!next) {
        return;
      }

      event.preventDefault();

      if (bounds && isDay(next) && clamp(next) !== active) {
        restoreFocus.current = true;
        setCursor(clamp(next));
      }
    };

    const arrow = (direction: -1 | 1) => {
      const target = offsetMonth(first, direction);
      const next = clamp(target);

      return (
        <button
          type="button"
          className={s.arrow}
          aria-label={direction === -1 ? 'Previous month' : 'Next month'}
          disabled={
            !bounds || !isDay(target) || next.slice(0, 7) !== target.slice(0, 7)
          }
          onClick={() => setCursor(next)}
        >
          <svg className={s.chevron} aria-hidden="true" viewBox="0 0 4 9">
            <path
              d={direction === -1 ? 'M4 0L0 4.5L4 9' : 'M0 0L4 4.5L0 9'}
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      );
    };

    const from = pending ?? start;
    const to = pending ?? end;

    const cell = (day: string) => {
      const date = parseDay(day);
      const inMonth = day.slice(0, 7) === first.slice(0, 7);
      const disabled =
        !inMonth || !bounds || day < bounds.minimum || day > bounds.maximum;
      const selected = !!from && !!to && inMonth && day >= from && day <= to;
      const isStart = selected && day === from;
      const isEnd = selected && day === to;
      const isToday = day === today && !disabled;

      return (
        <div
          key={day}
          role="gridcell"
          aria-selected={selected}
          className={cx(
            s.cell,
            selected && from !== to && s.in_range,
            isStart && !isEnd && s.start,
            isEnd && !isStart && s.end
          )}
        >
          <button
            type="button"
            data-day={day}
            className={cx(
              s.day,
              (isStart || isEnd) && s.selected,
              isToday && s.today
            )}
            aria-label={day}
            aria-current={isToday ? 'date' : undefined}
            disabled={disabled}
            tabIndex={!disabled && day === active ? 0 : -1}
            onClick={() => select(day)}
          >
            {date.getUTCDate()}
          </button>
        </div>
      );
    };

    return (
      <div
        {...props}
        ref={ref}
        role="group"
        className={cx(s.calendar, value && s.filled, className)}
      >
        <div className={s.caption}>
          {arrow(-1)}
          <span id={caption} aria-live="polite">
            {captionFormat === 'month' ? monthName : monthAndYear}
          </span>
          {arrow(1)}
        </div>
        <div className={s.weekdays} aria-hidden="true">
          {weekdays.map((name, i) => (
            <span key={i} className={s.weekday}>
              {name}
            </span>
          ))}
        </div>
        <div
          onFocus={() => {
            restoreFocus.current = true;
          }}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              restoreFocus.current = false;
            }
          }}
          onKeyDown={handleKeyDown}
          tabIndex={-1}
          role="grid"
          ref={grid}
          aria-labelledby={captionFormat === 'month' ? undefined : caption}
          aria-label={captionFormat === 'month' ? monthAndYear : undefined}
          aria-multiselectable={range || undefined}
        >
          {Array.from({ length: 6 }, (_, week) => (
            <div role="row" className={s.week} key={week}>
              {Array.from({ length: 7 }, (_day, index) =>
                cell(offsetDay(firstCell, week * 7 + index))
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }
);
Calendar.displayName = DISPLAY_NAME;
