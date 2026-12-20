import React from 'react';

import type { Appearance } from '@ui-kit/lib/appearance';
import { ComponentPlayground } from '@ui-kit/tests/e2e/ComponentPlayground';

import { DatePicker, DatePickerPrimaryTheme, type DatePickerMask } from '..';

interface PlaygroundProps {
  appearance: Appearance;
  isRange: boolean;
  mask?: DatePickerMask;
  locale?: string;
  weekStart?: 0 | 1;
  withCustomTrigger?: boolean;
  withBounds?: boolean;
}

export const DatePickerPlayground = ({
  appearance,
  isRange,
  mask,
  locale = 'en-US',
  weekStart = 1,
  withCustomTrigger,
  withBounds,
}: PlaygroundProps) => {
  const initial = isRange
    ? {
        mode: 'range' as const,
        defaultValue: { start: '2026-10-06', end: '2026-10-10' },
        maxRangeDays: withBounds ? 7 : undefined,
      }
    : { mode: 'single' as const, defaultValue: '2026-10-06' };

  return (
    <ComponentPlayground appearance={appearance} props={{ isRange }}>
      {() => (
        <DatePicker
          theme={DatePickerPrimaryTheme}
          {...initial}
          weekStart={weekStart}
          locale={locale}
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
}: {
  appearance: Appearance;
}) => {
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
