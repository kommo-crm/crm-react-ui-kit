import React from 'react';

import type { Appearance } from '@ui-kit/lib/appearance';
import { ComponentPlayground } from '@ui-kit/tests/e2e/ComponentPlayground';

import { DatePicker, DatePickerTheme } from '..';

export function DatePickerPlayground({
  appearance,
  isRange,
}: {
  appearance: Appearance;
  isRange: boolean;
}) {
  const initial = isRange
    ? {
        mode: 'range' as const,
        defaultValue: { start: '2026-10-06', end: '2026-10-10' },
      }
    : { mode: 'single' as const, defaultValue: '2026-10-06' };

  return (
    <ComponentPlayground appearance={appearance} props={{ isRange }}>
      {() => (
        <DatePicker theme={DatePickerTheme} {...initial}>
          <DatePicker.Input aria-label="Date" />
          <DatePicker.Popup>
            <DatePicker.Calendar lang="en" />
          </DatePicker.Popup>
        </DatePicker>
      )}
    </ComponentPlayground>
  );
}
