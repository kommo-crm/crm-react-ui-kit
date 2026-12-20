import React, {
  forwardRef,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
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

import s from './DatePickerCalendar.module.css';

export type DatePickerCalendarProps = Omit<
  ComponentPropsWithoutRef<'div'>,
  'children'
> & {
  /**
   * Controls whether the visible month caption includes its year.
   */
  captionFormat?: 'month-year' | 'month';
};
const DISPLAY_NAME = 'DatePicker.Calendar';

function keyboardTarget(
  day: string,
  key: string,
  weekStart: DatePickerWeekStart
) {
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
}

export const Calendar = forwardRef<HTMLDivElement, DatePickerCalendarProps>(
  ({ className, lang, captionFormat = 'month-year', ...props }, ref) => {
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
      locale: pickerLocale,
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
    const locale =
      pickerLocale ||
      lang ||
      (typeof document !== 'undefined' && document.documentElement.lang) ||
      undefined;
    const labels = useMemo(() => {
      const format = (options: Intl.DateTimeFormatOptions) => {
        const settings = { ...options, calendar: 'gregory', timeZone: 'UTC' };

        try {
          return new Intl.DateTimeFormat(locale, settings);
        } catch {
          return new Intl.DateTimeFormat(undefined, settings);
        }
      };

      const weekday = format({ weekday: 'short' });

      return {
        month: format({ month: 'long', year: 'numeric' }),
        shortMonth: format({ month: 'long' }),
        day: format({ month: 'long', day: 'numeric', year: 'numeric' }),
        weekdays: Array.from({ length: 7 }, (_, i) => {
          const index = (weekStart + i) % 7;

          return (
            weekdayNames?.[index] ||
            weekday.format(parseDay(offsetDay('2023-12-31', index))).slice(0, 2)
          );
        }),
      };
    }, [locale, weekStart, weekdayNames]);

    function formatDate(date: Date, formatter: Intl.DateTimeFormat) {
      const month = monthNames?.[date.getUTCMonth()];

      if (!month) {
        return formatter.format(date);
      }

      return formatter
        .formatToParts(date)
        .map((part, index, parts) => {
          if (part.type === 'month') {
            return month;
          }

          /**
           * Some locales emit the month suffix as a separate literal.
           */
          if (part.type === 'literal' && parts[index - 1]?.type === 'month') {
            const suffix = part.value.trimEnd();

            if (suffix && month.endsWith(suffix)) {
              return part.value.slice(suffix.length);
            }
          }

          return part.value;
        })
        .join('');
    }

    const firstDate = parseDay(first);
    const monthAndYear = formatDate(firstDate, labels.month);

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

    function select(day: string) {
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
    }

    function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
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
    }

    function arrow(direction: -1 | 1) {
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
    }

    const from = pending ?? start;
    const to = pending ?? end;

    function cell(day: string) {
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
            aria-label={formatDate(date, labels.day)}
            aria-current={isToday ? 'date' : undefined}
            disabled={disabled}
            tabIndex={!disabled && day === active ? 0 : -1}
            onClick={() => select(day)}
          >
            {date.getUTCDate()}
          </button>
        </div>
      );
    }

    return (
      <div
        {...props}
        lang={locale}
        ref={ref}
        role="group"
        className={cx(s.calendar, value && s.filled, className)}
      >
        <div className={s.caption}>
          {arrow(-1)}
          <span id={caption} aria-live="polite">
            {captionFormat === 'month'
              ? monthNames?.[firstDate.getUTCMonth()] ||
                labels.shortMonth.format(firstDate)
              : monthAndYear}
          </span>
          {arrow(1)}
        </div>
        <div className={s.weekdays} aria-hidden="true">
          {labels.weekdays.map((name, i) => (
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
