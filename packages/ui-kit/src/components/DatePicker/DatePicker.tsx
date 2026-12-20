import React, { forwardRef, useRef, useState } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { DatePickerProvider } from './DatePicker.context';
import type { DatePickerProps } from './DatePicker.props';
import { Calendar } from './components/Calendar/Calendar';
import { Popup } from './components/Popup/Popup';
import { usePickerPopup } from './usePickerPopup';
import { Input } from './components/Input/Input';
import {
  isDay,
  isRange,
  formatSelection,
  parseSelection,
  type Selection,
} from './dates';

import s from './DatePicker.module.css';

const Root = forwardRef<HTMLDivElement, DatePickerProps>((props, ref) => {
  const {
    children,
    theme,
    mode,
    className,
    value,
    onChange,
    onBlur,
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
  const display = formatSelection(selected);
  const popup = usePickerPopup(isOpen, isDefaultOpen, onOpen);
  const signature = String(popup.open) + (mode ?? 'single') + display;
  const [draft, setDraft] = useState<{
    signature: string;
    day: string | null;
    text: string | null;
  }>({ signature, day: null, text: null });
  const themeClass = useThemeClassName(theme);

  if (draft.signature !== signature) {
    setDraft({ signature, day: null, text: null });
  }

  function commit(next: Selection) {
    setDraft({ signature, day: null, text: null });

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
  }

  function applyText() {
    if (draft.text === null) {
      return;
    }

    const next = parseSelection(draft.text, range);

    if (next !== undefined && formatSelection(next) !== display) {
      commit(next);
    } else {
      setDraft({ signature, day: null, text: null });
    }
  }

  return (
    <DatePickerProvider
      popup={popup}
      themeClass={themeClass}
      value={selected}
      range={range}
      pending={draft.day}
      setPending={(day) => setDraft({ signature, day, text: null })}
      commit={commit}
      text={draft.text ?? display}
      setText={(text) => setDraft({ signature, day: null, text })}
      applyText={applyText}
    >
      <div
        role="presentation"
        {...rest}
        onBlur={(e) => {
          onBlur?.(e);

          if (
            !e.defaultPrevented &&
            !e.currentTarget.contains(e.relatedTarget) &&
            !popup.surface.current?.contains(e.relatedTarget)
          ) {
            applyText();
          }
        }}
        ref={ref}
        className={cx(s.date_picker, themeClass, className)}
      >
        {children}
      </div>
    </DatePickerProvider>
  );
});

Root.displayName = 'DatePicker';
export const DatePicker = Object.assign(Root, { Input, Popup, Calendar });
