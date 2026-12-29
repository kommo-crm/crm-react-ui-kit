import React, { useState } from 'react';

import { ComponentPlayground } from '@ui-kit/tests/e2e/ComponentPlayground';

import {
  DatePicker,
  DatePickerButtonTheme,
  DatePickerCalendarTheme,
  DatePickerContentTheme,
  DatePickerIconTheme,
} from '..';

import { englishLabels } from '../__stories__/DatePicker.labels';

import type { PlaygroundProps } from './DatePicker.e2e-playground.props';

export const DatePickerPlayground = ({
  appearance,
  isRange,
  format,
  labels = englishLabels,
  weekStart = 1,
  withCustomTrigger,
  withBounds,
  isEmpty,
  defaultVisibleDate,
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
          {...initial}
          minDate={withBounds ? '2026-10-05' : undefined}
          maxDate={withBounds ? '2026-10-20' : undefined}
        >
          <DatePicker.Trigger asChild>
            {withCustomTrigger ? (
              <button type="button">Reschedule</button>
            ) : (
              <DatePicker.Button
                theme={DatePickerButtonTheme}
                aria-label="Date"
              >
                <DatePicker.Icon theme={DatePickerIconTheme} />
                <DatePicker.Value format={format} />
              </DatePicker.Button>
            )}
          </DatePicker.Trigger>
          <DatePicker.Content
            theme={DatePickerContentTheme}
            aria-label="Choose dates"
          >
            <DatePicker.Calendar
              theme={DatePickerCalendarTheme}
              labels={labels}
              weekStart={weekStart}
              captionFormat={withBounds ? 'month' : 'month-year'}
              defaultVisibleDate={defaultVisibleDate}
            />
          </DatePicker.Content>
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
            <DatePicker defaultValue="2026-10-06">
              <DatePicker.Trigger>Choose day</DatePicker.Trigger>
              <DatePicker.Content
                theme={DatePickerContentTheme}
                aria-label="Choose dates"
              >
                <DatePicker.Calendar
                  theme={DatePickerCalendarTheme}
                  labels={englishLabels}
                />
              </DatePicker.Content>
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
            defaultValue="2026-10-15"
            minDate="2026-09-10"
            maxDate="2026-11-20"
          >
            <DatePicker.Trigger>Due date</DatePicker.Trigger>
            <DatePicker.Content
              theme={DatePickerContentTheme}
              aria-label="Choose dates"
            >
              <DatePicker.Calendar
                theme={DatePickerCalendarTheme}
                labels={englishLabels}
              />
              <button type="button" style={{ display: 'none' }}>
                Clear
              </button>
              <button type="button" style={{ visibility: 'hidden' }}>
                Apply
              </button>
            </DatePicker.Content>
          </DatePicker>
          <button type="button">After</button>
          <button type="button">Page end</button>
        </div>
      )}
    </ComponentPlayground>
  );
};

/**
 * Closes the popup from its own button, which is disabled until the window gets
 * the `saved` event, by Enter in its input, or from a button outside, which is
 * there only while the popup is open.
 */
export const SavingPicker = ({
  appearance,
}: Pick<PlaygroundProps, 'appearance'>) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = () => {
    setIsSaving(true);
    window.addEventListener(
      'saved',
      () => {
        setIsSaving(false);
        setIsOpen(false);
      },
      { once: true }
    );
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter') {
      setIsOpen(!isOpen);
    }
  };

  return (
    <ComponentPlayground appearance={appearance} props={{}}>
      {() => (
        <>
          <DatePicker isOpen={isOpen} onOpenChange={(next) => setIsOpen(next)}>
            <DatePicker.Trigger>Due date</DatePicker.Trigger>
            <DatePicker.Content
              theme={DatePickerContentTheme}
              aria-label="Choose dates"
            >
              <DatePicker.Calendar
                theme={DatePickerCalendarTheme}
                labels={englishLabels}
              />
              <button type="button" disabled={isSaving} onClick={handleSave}>
                Save
              </button>
              <input aria-label="Note" onKeyDown={handleKeyDown} />
            </DatePicker.Content>
          </DatePicker>
          <input aria-label="Search" onKeyDown={handleKeyDown} />
          {isOpen && (
            <button
              type="button"
              style={{ marginLeft: 300 }}
              onClick={() => setIsOpen(false)}
            >
              Cancel
            </button>
          )}
        </>
      )}
    </ComponentPlayground>
  );
};

/**
 * Renders the calendar directly in the root, without a popup.
 */
export const InlinePicker = ({
  appearance,
}: Pick<PlaygroundProps, 'appearance'>) => (
  <ComponentPlayground appearance={appearance} props={{}}>
    {() => (
      <DatePicker defaultValue="2026-10-06">
        <DatePicker.Calendar
          theme={DatePickerCalendarTheme}
          labels={englishLabels}
        />
      </DatePicker>
    )}
  </ComponentPlayground>
);

/**
 * Puts a picker with no room for the calendar on either side into a block that
 * clips it, into a scrollable block lower than the calendar, into a fixed layer
 * over a scrollable page, or onto the page itself.
 */
export const CrampedPicker = ({
  appearance,
  place,
}: Pick<PlaygroundProps, 'appearance'> & {
  place: 'clipped' | 'low' | 'fixed' | 'page';
}) => {
  const picker = (
    <DatePicker defaultValue="2026-10-06">
      <DatePicker.Trigger>Choose day</DatePicker.Trigger>
      <DatePicker.Content
        theme={DatePickerContentTheme}
        aria-label="Choose dates"
      >
        <DatePicker.Calendar
          theme={DatePickerCalendarTheme}
          labels={englishLabels}
        />
      </DatePicker.Content>
    </DatePicker>
  );

  return (
    <ComponentPlayground appearance={appearance} props={{ place }}>
      {() => (
        <div style={{ height: 2000 }}>
          <div
            data-testid="place"
            style={
              {
                clipped: { height: 240, overflow: 'hidden' },
                low: { height: 120, overflowY: 'auto' },
                fixed: { position: 'fixed', inset: 0 },
                page: {},
              }[place] as React.CSSProperties
            }
          >
            <div style={{ paddingTop: 180, paddingBottom: 400 }}>{picker}</div>
          </div>
        </div>
      )}
    </ComponentPlayground>
  );
};

/**
 * Puts a picker into a layer over the page, as a modal does.
 */
export const LayeredPicker = ({
  appearance,
}: Pick<PlaygroundProps, 'appearance'>) => {
  return (
    <ComponentPlayground appearance={appearance} props={{}}>
      {() => (
        <div
          data-testid="layer"
          style={{ position: 'fixed', inset: 0, zIndex: 500 }}
        >
          <DatePicker defaultValue="2026-10-06">
            <DatePicker.Trigger>Choose day</DatePicker.Trigger>
            <DatePicker.Content
              theme={DatePickerContentTheme}
              aria-label="Choose dates"
            >
              <DatePicker.Calendar
                theme={DatePickerCalendarTheme}
                labels={englishLabels}
              />
            </DatePicker.Content>
          </DatePicker>
        </div>
      )}
    </ComponentPlayground>
  );
};

/**
 * Shows the parts with the content of an application: an own trigger without a
 * layout of its own, a long text in a field with a narrow parent.
 */
export const ContentPicker = ({
  appearance,
  labels = englishLabels,
}: Pick<PlaygroundProps, 'appearance' | 'labels'>) => {
  return (
    <ComponentPlayground appearance={appearance} props={{}}>
      {() => (
        <div style={{ width: 180 }}>
          <DatePicker defaultValue="2026-09-06">
            <DatePicker.Trigger>
              <DatePicker.Icon theme={DatePickerIconTheme} data-testid="icon" />{' '}
              <DatePicker.Value />
            </DatePicker.Trigger>
          </DatePicker>
          <DatePicker defaultValue="2026-09-06">
            <DatePicker.Trigger asChild>
              <DatePicker.Button
                theme={DatePickerButtonTheme}
                aria-label="Date"
              >
                <DatePicker.Icon theme={DatePickerIconTheme} />
                <DatePicker.Value data-testid="long">
                  Domingo 6 de septiembre de 2026, Constantinopolitanischerweg
                </DatePicker.Value>
              </DatePicker.Button>
            </DatePicker.Trigger>
            <DatePicker.Content
              theme={DatePickerContentTheme}
              aria-label="Choose dates"
            >
              <DatePicker.Calendar
                theme={DatePickerCalendarTheme}
                labels={labels}
              />
            </DatePicker.Content>
          </DatePicker>
        </div>
      )}
    </ComponentPlayground>
  );
};
