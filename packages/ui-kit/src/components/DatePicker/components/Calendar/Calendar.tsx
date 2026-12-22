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
import { InDatePickerContent, useDatePicker } from '../../DatePicker.context';
import {
  calendarBounds,
  isDay,
  offsetDay,
  offsetMonth,
  parseDay,
  selectionEnds,
  startOfWeek,
  todayKey,
} from '../../dates';

import type { DatePickerCalendarProps } from './Calendar.props';
import { focusActiveDay } from './focusActiveDay';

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
      return startOfWeek(day, weekStart);
    case 'End':
      return offsetDay(startOfWeek(day, weekStart), 6);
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
    const inPopup = useContext(InDatePickerContent);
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
    const [start, end] = selectionEnds(value);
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
    const firstCell = startOfWeek(first, weekStart);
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
        focusActiveDay(container);
      }
    }, [active, weekStart, hasAvailableDates]);

    const select = (day: string) => {
      setCursor(day);

      if (!range) {
        commit(day);
      } else if (pending) {
        const [from, to] = [pending, day].sort();

        commit({ start: from, end: to });
      } else {
        setPending(day);

        return;
      }

      if (inPopup) {
        popup.request(false, true);
      }
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.defaultPrevented) {
        return;
      }

      if (event.repeat && event.key === 'Enter') {
        /**
         * Ignores auto-repeat: the first press already opened the popup or
         * selected a day, and the repeats would select the focused day again.
         */
        event.preventDefault();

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

      const day = clamp(next);

      if (bounds && isDay(next) && day !== active) {
        setCursor(day);
      }
    };

    const isMonthAvailable = (month: string) =>
      !!bounds &&
      isDay(month) &&
      clamp(month).slice(0, 7) === month.slice(0, 7);

    const arrow = (direction: -1 | 1) => {
      const target = offsetMonth(first, direction);
      const next = clamp(target);

      return (
        <button
          type="button"
          className={s.arrow}
          aria-label={direction === -1 ? 'Previous month' : 'Next month'}
          disabled={!isMonthAvailable(target)}
          onClick={() => {
            /**
             * The arrow is disabled in the next month when it reaches a limit,
             * and a disabled button drops focus to the page, so focus moves to
             * the active day instead.
             */
            if (!isMonthAvailable(offsetMonth(next, direction))) {
              restoreFocus.current = true;
            }

            setCursor(next);
          }}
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
      if (!isDay(day)) {
        return <div key={day} role="gridcell" className={s.cell} />;
      }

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
          <span id={caption} className={s.title} aria-live="polite">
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
