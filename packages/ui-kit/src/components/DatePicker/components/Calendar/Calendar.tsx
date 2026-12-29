import React, {
  forwardRef,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';
import { KeyboardKey } from '@ui-kit/lib/keyboard';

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
import { useOwnEnter } from '../../useOwnEnter';

import type { DatePickerCalendarProps } from './Calendar.props';
import { focusActiveDay } from './focusActiveDay';

import s from './DatePickerCalendar.module.css';

const DISPLAY_NAME = 'DatePicker.Calendar';

const keyboardTarget = (
  day: string,
  key: string,
  weekStart: DatePickerWeekStart
) => {
  switch (key) {
    case KeyboardKey.ARROW_RIGHT:
      return offsetDay(day, 1);
    case KeyboardKey.ARROW_LEFT:
      return offsetDay(day, -1);
    case KeyboardKey.ARROW_DOWN:
      return offsetDay(day, 7);
    case KeyboardKey.ARROW_UP:
      return offsetDay(day, -7);
    case KeyboardKey.HOME:
      return startOfWeek(day, weekStart);
    case KeyboardKey.END:
      return offsetDay(startOfWeek(day, weekStart), 6);
    case KeyboardKey.PAGE_UP:
      return offsetMonth(day, -1);
    case KeyboardKey.PAGE_DOWN:
      return offsetMonth(day, 1);
    default:
      return undefined;
  }
};

export const Calendar = forwardRef<HTMLDivElement, DatePickerCalendarProps>(
  (
    {
      labels,
      theme,
      weekStart: weekStartProp = 1,
      className,
      captionFormat = 'month-year',
      defaultVisibleDate,
      onVisibleMonthChange,
      ...props
    },
    ref
  ) => {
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
    } = useDatePicker(DISPLAY_NAME);
    const themeClassName = useThemeClassName(theme);
    const weekStart =
      Number.isInteger(weekStartProp) &&
      weekStartProp >= 0 &&
      weekStartProp <= 6
        ? weekStartProp
        : 1;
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

    const initialDay =
      start ?? (isDay(defaultVisibleDate) ? defaultVisibleDate : today);
    const [cursor, setCursor] = useState(initialDay);
    const [previous, setPrevious] = useState(signature);

    const active = clamp(cursor);

    if (active !== cursor) {
      setCursor(active);
    }

    if (previous !== signature) {
      setPrevious(signature);

      if (active !== start && active !== end) {
        setCursor(clamp(initialDay));
      }
    }

    const visibleMonth = active.slice(0, 7);
    const first = visibleMonth + '-01';
    const firstCell = startOfWeek(first, weekStart);
    const caption = useId();
    const { grid } = popup;
    const {
      handleKeyDown: handleEnterDown,
      handleKeyPress,
      handleBlur: handleEnterBlur,
    } = useOwnEnter();
    const restoreFocus = useRef(false);
    /**
     * A month arrow is disabled at a limit, and a disabled button drops focus
     * to the page, so focus moves to the active day instead. React does not
     * report the blur of a button that it disables itself, so the ref still
     * holds the arrow after the render.
     */
    const focusedArrow = useRef<HTMLButtonElement | null>(null);
    const monthName = labels.months[parseDay(first).getUTCMonth()] ?? '';
    const monthAndYear = `${monthName} ${first.slice(0, 4)}`;
    const weekdays = Array.from(
      { length: 7 },
      (_, column) => labels.weekdays[(weekStart + column) % 7]
    );

    const isMonthAvailable = (month: string) =>
      !!bounds &&
      isDay(month) &&
      clamp(month).slice(0, 7) === month.slice(0, 7);

    const previousMonth = offsetMonth(first, -1);
    const nextMonth = offsetMonth(first, 1);
    const hasPreviousMonth = isMonthAvailable(previousMonth);
    const hasNextMonth = isMonthAvailable(nextMonth);
    const hasAvailableDates = Boolean(bounds);

    useLayoutEffect(() => {
      const container = grid.current;
      const isArrowLost = !!focusedArrow.current?.disabled;

      if (isArrowLost) {
        focusedArrow.current = null;
      }

      if (container && (restoreFocus.current || isArrowLost)) {
        focusActiveDay(container);
      }
    }, [
      grid,
      active,
      weekStart,
      hasAvailableDates,
      hasPreviousMonth,
      hasNextMonth,
    ]);

    /**
     * Keeps a new callback, or the second effect run of StrictMode, from
     * reporting the same month again.
     */
    const reportedMonth = useRef<string | null>(null);

    useEffect(() => {
      if (reportedMonth.current !== visibleMonth) {
        reportedMonth.current = visibleMonth;
        onVisibleMonthChange?.(visibleMonth);
      }
    }, [visibleMonth, onVisibleMonthChange]);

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
      handleEnterDown(event);

      if (event.defaultPrevented) {
        return;
      }

      if (event.key === KeyboardKey.ESCAPE && pending && !inPopup) {
        event.preventDefault();
        setPending(null);

        return;
      }

      if (event.altKey || event.ctrlKey || event.metaKey) {
        return;
      }

      const next = keyboardTarget(active, event.key, weekStart);

      if (!next) {
        return;
      }

      event.preventDefault();

      const day = clamp(next);

      if (bounds && isDay(next) && day !== active) {
        setCursor(day);
      }
    };

    const arrow = (direction: -1 | 1) => {
      const isPrevious = direction === -1;

      return (
        <button
          type="button"
          className={s.arrow}
          aria-label={isPrevious ? labels.previousMonth : labels.nextMonth}
          disabled={!(isPrevious ? hasPreviousMonth : hasNextMonth)}
          onFocus={(event) => {
            focusedArrow.current = event.currentTarget;
          }}
          onBlur={() => {
            focusedArrow.current = null;
          }}
          onClick={() =>
            setCursor(clamp(isPrevious ? previousMonth : nextMonth))
          }
        >
          <svg className={s.chevron} aria-hidden="true" viewBox="0 0 4 9">
            <path
              d={isPrevious ? 'M4 0L0 4.5L4 9' : 'M0 0L4 4.5L0 9'}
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
      const inMonth = day.slice(0, 7) === visibleMonth;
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
              !disabled && s.available,
              (isStart || isEnd) && s.selected,
              isToday && s.today
            )}
            aria-label={day}
            aria-current={day === today ? 'date' : undefined}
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
        className={cx(s.calendar, value && s.filled, themeClassName, className)}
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
          onFocus={(event) => {
            restoreFocus.current = true;

            /**
             * A press focuses the day even when it ends elsewhere without
             * a click. The arrow keys start from the active day.
             */
            if (event.target.dataset.day) {
              setCursor(event.target.dataset.day);
            }
          }}
          onBlur={(event) => {
            handleEnterBlur();

            if (!event.currentTarget.contains(event.relatedTarget)) {
              restoreFocus.current = false;
            }
          }}
          onKeyDown={handleKeyDown}
          onKeyPress={handleKeyPress}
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
