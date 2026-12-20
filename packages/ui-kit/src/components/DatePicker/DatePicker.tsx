import React, { forwardRef, useRef, useState } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { DatePickerProvider } from './DatePicker.context';
import type { DatePickerProps } from './DatePicker.props';
import { Calendar } from './components/Calendar/Calendar';
import { Popup } from './components/Popup/Popup';
import { usePickerPopup } from './usePickerPopup';
import { Trigger } from './components/Trigger/Trigger';
import { Input } from './components/Input/Input';
import { isDay, isRange, type Selection } from './dates';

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
    locale,
    monthNames,
    weekdayNames,
    minDate,
    maxDate,
    maxRangeDays,
    isOpen,
    isDefaultOpen = false,
    onOpen,
    defaultValue = null,
    ...rest
  } = props;
  const controlled = useRef(value !== undefined).current;
  const [local, setLocal] = useState(defaultValue);
  const raw = controlled ? value : local;
  const range = mode === 'range';
  const selected = (range ? isRange(raw) : isDay(raw)) ? (raw ?? null) : null;
  const popup = usePickerPopup(isOpen, isDefaultOpen, onOpen);
  const start = typeof selected === 'string' ? selected : selected?.start;
  const end = typeof selected === 'string' ? undefined : selected?.end;
  const signature = [popup.open, range, start, end].join('/');
  const [draft, setDraft] = useState<{ signature: string; day: string | null }>(
    {
      signature,
      day: null,
    }
  );
  const themeClass = useThemeClassName(theme);

  if (draft.signature !== signature) {
    setDraft({ signature, day: null });
  }

  const commit = (next: Selection) => {
    setDraft({ signature, day: null });

    if (!controlled) {
      setLocal(next);
    }

    if (mode === 'range') {
      if (typeof next !== 'string') {
        onChange?.(next);
      }
    } else if (next === null || typeof next === 'string') {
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
      locale={locale}
      monthNames={monthNames}
      weekdayNames={weekdayNames}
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
        {children}
      </div>
    </DatePickerProvider>
  );
});

Root.displayName = 'DatePicker';
export const DatePicker = Object.assign(Root, {
  Trigger,
  Input,
  Popup,
  Calendar,
});
