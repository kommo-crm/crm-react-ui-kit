import React from 'react';

import { ComponentPlayground } from '@ui-kit/tests/e2e/ComponentPlayground';

import { DatePicker, DatePickerPrimaryTheme } from '..';

import type { PlaygroundProps } from './DatePicker.e2e-playground.props';

export const DatePickerPlayground = ({
  appearance,
  isRange,
  mask,
  monthNames,
  weekStart = 1,
  withCustomTrigger,
  withBounds,
  isEmpty,
}: PlaygroundProps) => {
  const initial = isRange
    ? {
        mode: 'range' as const,
        defaultValue: { start: '2026-10-06', end: '2026-10-10' },
        maxRangeDays: withBounds ? 7 : undefined,
      }
    : { mode: 'single' as const, defaultValue: isEmpty ? null : '2026-10-06' };

  return (
    <ComponentPlayground appearance={appearance} props={{ isRange }}>
      {() => (
        <DatePicker
          theme={DatePickerPrimaryTheme}
          {...initial}
          weekStart={weekStart}
          monthNames={monthNames}
          minDate={withBounds ? '2026-10-05' : undefined}
          maxDate={withBounds ? '2026-10-20' : undefined}
        >
          <DatePicker.Trigger asChild>
            {withCustomTrigger ? (
              <button type="button">Reschedule</button>
            ) : (
              <DatePicker.Input mask={mask} aria-label="Date">
                <DatePicker.Input.Icon />
                <DatePicker.Input.Value />
              </DatePicker.Input>
            )}
          </DatePicker.Trigger>
          <DatePicker.Popup aria-label="Choose dates">
            <DatePicker.Calendar
              captionFormat={withBounds ? 'month' : 'month-year'}
            />
          </DatePicker.Popup>
        </DatePicker>
      )}
    </ComponentPlayground>
  );
};

export const ScrollablePicker = ({
  appearance,
}: Pick<PlaygroundProps, 'appearance'>) => {
  return (
    <ComponentPlayground appearance={appearance} props={{}}>
      {() => (
        <div
          data-testid="scrollport"
          style={{
            position: 'fixed',
            top: 10,
            left: 30,
            width: 360,
            height: 440,
            overflowY: 'auto',
          }}
        >
          <div style={{ paddingTop: 380, paddingBottom: 600 }}>
            <DatePicker
              theme={DatePickerPrimaryTheme}
              defaultValue="2026-10-06"
            >
              <DatePicker.Trigger>Choose day</DatePicker.Trigger>
              <DatePicker.Popup aria-label="Choose dates">
                <DatePicker.Calendar />
              </DatePicker.Popup>
            </DatePicker>
          </div>
        </div>
      )}
    </ComponentPlayground>
  );
};

export const FormPicker = ({
  appearance,
}: Pick<PlaygroundProps, 'appearance'>) => {
  return (
    <ComponentPlayground appearance={appearance} props={{}}>
      {() => (
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button">Before</button>
          <DatePicker
            theme={DatePickerPrimaryTheme}
            defaultValue="2026-10-15"
            minDate="2026-09-10"
            maxDate="2026-11-20"
          >
            <DatePicker.Trigger>Due date</DatePicker.Trigger>
            <DatePicker.Popup aria-label="Choose dates">
              <DatePicker.Calendar />
              <button type="button" style={{ display: 'none' }}>
                Clear
              </button>
            </DatePicker.Popup>
          </DatePicker>
          <input type="hidden" name="due" value="2026-10-15" />
          <button type="button" style={{ display: 'none' }}>
            Hidden
          </button>
          <button type="button" style={{ visibility: 'hidden' }}>
            Invisible
          </button>
          <button type="button">After</button>
          <button type="button">Page end</button>
        </div>
      )}
    </ComponentPlayground>
  );
};
