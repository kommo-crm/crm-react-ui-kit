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

import { InDatePickerPopup, useDatePicker } from '../../DatePicker.context';
import { isDay, offsetDay, offsetMonth, parseDay, todayKey } from '../../dates';

import s from './DatePickerCalendar.module.css';

export type DatePickerCalendarProps = Omit<
  ComponentPropsWithoutRef<'div'>,
  'children'
>;
const DISPLAY_NAME = 'DatePicker.Calendar';

function keyboardTarget(day: string, key: string) {
  const weekday = (parseDay(day).getUTCDay() + 6) % 7;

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
  ({ className, lang, ...props }, ref) => {
    const inPopup = useContext(InDatePickerPopup);
    const { range, value, pending, setPending, commit, popup } =
      useDatePicker(DISPLAY_NAME);
    const start = typeof value === 'string' ? value : value?.start;
    const end = typeof value === 'string' ? value : value?.end;
    const signature = [range, start, end].join(':');
    const today = todayKey();
    const [active, setActive] = useState(start ?? today);
    const [previous, setPrevious] = useState(signature);

    if (previous !== signature) {
      setPrevious(signature);

      if (active !== start && active !== end) {
        setActive(start ?? today);
      }
    }

    const first = active.slice(0, 7) + '-01';
    const firstCell = offsetDay(
      first,
      -((parseDay(first).getUTCDay() + 6) % 7)
    );
    const caption = useId();
    const grid = useRef<HTMLDivElement>(null);
    const restoreFocus = useRef(false);
    const locale =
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
        day: format({ month: 'long', day: 'numeric', year: 'numeric' }),
        weekdays: Array.from({ length: 7 }, (_, i) =>
          weekday.format(parseDay(offsetDay('2024-01-01', i))).slice(0, 2)
        ),
      };
    }, [locale]);

    useLayoutEffect(() => {
      if (restoreFocus.current) {
        grid.current
          ?.querySelector<HTMLButtonElement>('button[tabindex="0"]')
          ?.focus();
      }

      restoreFocus.current = false;
    }, [active]);

    function select(day: string) {
      setActive(day);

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

      if (!(target instanceof HTMLButtonElement) || !target.dataset.day) {
        return;
      }

      const next = keyboardTarget(target.dataset.day, event.key);

      if (!next) {
        return;
      }

      event.preventDefault();

      if (isDay(next) && next !== active) {
        restoreFocus.current = true;
        setActive(next);
      }
    }

    function arrow(direction: -1 | 1) {
      const target = offsetMonth(first, direction);

      return (
        <button
          type="button"
          className={s.arrow}
          aria-label={direction === -1 ? 'Previous month' : 'Next month'}
          disabled={!isDay(target)}
          onClick={() => setActive(target)}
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
      const disabled = day.slice(0, 7) !== first.slice(0, 7);
      const selected = !!from && !!to && !disabled && day >= from && day <= to;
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
            aria-label={labels.day.format(date)}
            aria-current={isToday ? 'date' : undefined}
            disabled={disabled}
            tabIndex={day === active ? 0 : -1}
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
        lang={lang}
        ref={ref}
        role="group"
        className={cx(s.calendar, value && s.filled, className)}
      >
        <div className={s.caption}>
          {arrow(-1)}
          <span id={caption} aria-live="polite">
            {labels.month.format(parseDay(first))}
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
          onKeyDown={handleKeyDown}
          tabIndex={-1}
          role="grid"
          ref={grid}
          aria-labelledby={caption}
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
