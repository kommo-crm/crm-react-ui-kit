import React, { forwardRef, useRef, useState } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { DatePickerProvider, InDatePickerContent } from './DatePicker.context';
import type {
  DatePickerProps,
  DatePickerRange,
  RangeDraft,
} from './DatePicker.props';
/**
 * The build names the stylesheet of a part after its file, so a second
 * `Button.tsx` would take the public path `assets/Button.css` from `Button`.
 */
import { Button } from './components/Button/DatePickerButton';
import { Content } from './components/Content/DatePickerContent';
import { Icon } from './components/Icon/DatePickerIcon';
import { Calendar } from './components/Calendar/Calendar';
import { Trigger } from './components/Trigger/Trigger';
import { Value } from './components/Value/Value';
import { usePickerPopup } from './usePickerPopup';
import { calendarBounds, isDay, isRange, selectionEnds } from './dates';

import s from './DatePicker.module.css';

const Root = forwardRef<HTMLDivElement, DatePickerProps>((props, ref) => {
  const {
    children,
    theme,
    mode,
    className,
    value,
    onChange,
    weekStart = 1,
    labels,
    minDate,
    maxDate,
    maxRangeDays,
    isOpen,
    isDefaultOpen = false,
    onOpenChange,
    defaultValue = null,
    ...rest
  } = props;
  const controlled = useRef(value !== undefined).current;
  const [local, setLocal] = useState(defaultValue);
  const raw = controlled ? value : local;
  const range = mode === 'range';
  const selected = (range ? isRange(raw) : isDay(raw)) ? (raw ?? null) : null;
  const popup = usePickerPopup(isOpen, isDefaultOpen, onOpenChange);
  const [start, end] = selectionEnds(selected);
  const signature = [popup.open, range, start, end].join('/');
  const [draft, setDraft] = useState<RangeDraft>({
    signature,
    day: null,
  });
  const themeClass = useThemeClassName(theme);
  const limits = calendarBounds(
    minDate,
    maxDate,
    range ? maxRangeDays : undefined
  );

  /**
   * Limits are checked without narrowing by the draft: the narrowed interval
   * always contains its own first day.
   */
  if (
    draft.signature !== signature ||
    (draft.day !== null &&
      (!limits || draft.day < limits.minimum || draft.day > limits.maximum))
  ) {
    setDraft({ signature, day: null });
  }

  const commit = (next: string | DatePickerRange) => {
    setDraft({ signature, day: null });

    if (!controlled) {
      setLocal(next);
    }

    if (mode === 'range') {
      if (typeof next !== 'string') {
        onChange?.(next);
      }
    } else if (typeof next === 'string') {
      onChange?.(next);
    }
  };

  return (
    <DatePickerProvider
      popup={popup}
      themeClass={themeClass}
      value={selected}
      range={range}
      pending={draft.day}
      setPending={(day) => setDraft({ signature, day })}
      commit={commit}
      weekStart={
        Number.isInteger(weekStart) && weekStart >= 0 && weekStart <= 6
          ? weekStart
          : 1
      }
      labels={labels}
      minDate={minDate}
      maxDate={maxDate}
      maxRangeDays={maxRangeDays}
    >
      <div
        role="presentation"
        {...rest}
        ref={ref}
        className={cx(s.date_picker, themeClass, className)}
      >
        {/**
         * A picker inside the content of another one is not in its own popup.
         */}
        <InDatePickerContent.Provider value={false}>
          {children}
        </InDatePickerContent.Provider>
      </div>
    </DatePickerProvider>
  );
});

Root.displayName = 'DatePicker';
export const DatePicker = Object.assign(Root, {
  Trigger,
  Button,
  Icon,
  Value,
  Content,
  Calendar,
});
