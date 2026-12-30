import '@testing-library/jest-dom';
import React, { StrictMode, type KeyboardEvent, useState } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import {
  DatePicker,
  DatePickerButtonTheme,
  DatePickerCalendarTheme,
  DatePickerContentTheme,
  type DatePickerLabels,
  type DatePickerRange,
} from '..';

import { englishLabels } from '../__stories__/DatePicker.labels';

const bounds = {
  minDate: '2026-10-05',
  maxDate: '2026-10-20',
};
const day = (number: number) =>
  screen.getByLabelText(`2026-10-${String(number).padStart(2, '0')}`, {
    selector: 'button',
  });

describe('DatePicker.Calendar', () => {
  it('takes every text from the labels and updates them', async () => {
    const weekdays = ['Sun.', 'Mon.', 'Tue.', 'Wed.', 'Thu.', 'Fri.', 'Sat.'];
    const labels = {
      months: Array.from({ length: 12 }, (_, i) => `Month ${i + 1}`),
      weekdays,
      previousMonth: 'Back',
      nextMonth: 'Forward',
    };
    const view = (weekStart: 1 | 6, texts: DatePickerLabels) => (
      <DatePicker defaultValue="2026-12-31">
        <DatePicker.Calendar
          theme={DatePickerCalendarTheme}
          labels={texts}
          weekStart={weekStart}
          lang="es"
          captionFormat="month"
        />
      </DatePicker>
    );
    const { rerender } = render(view(6, labels));
    const headers = () =>
      Array.from(
        screen.getByText('Sun.').parentElement!.children,
        (el) => el.textContent
      );

    expect(headers()).toEqual([
      'Sat.',
      'Sun.',
      'Mon.',
      'Tue.',
      'Wed.',
      'Thu.',
      'Fri.',
    ]);
    expect(screen.getByText('Month 12')).toBeVisible();
    expect(screen.getByRole('grid', { name: 'Month 12 2026' })).toBeVisible();
    expect(screen.getByRole('button', { name: '2026-12-31' })).toBeEnabled();
    await userEvent
      .setup()
      .click(screen.getByRole('button', { name: 'Forward' }));
    expect(screen.getByRole('grid', { name: 'Month 1 2027' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Back' })).toBeEnabled();

    rerender(view(1, { ...englishLabels, weekdays }));
    expect(headers()).toEqual([...weekdays.slice(1), weekdays[0]]);
    expect(screen.getByRole('grid', { name: 'January 2027' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Next month' })).toBeEnabled();
  });

  it('includes both limits and blocks navigation outside the available months', async () => {
    const onChange = jest.fn();

    render(
      <DatePicker {...bounds} defaultValue="2026-10-04" onChange={onChange}>
        <DatePicker.Calendar
          theme={DatePickerCalendarTheme}
          labels={englishLabels}
        />
      </DatePicker>
    );

    expect(day(5)).toHaveAttribute('tabindex', '0');
    expect(day(4)).toBeDisabled();
    expect(day(21)).toBeDisabled();

    for (const name of ['Previous month', 'Next month']) {
      expect(
        screen.getByLabelText(name, { selector: 'button' })
      ).toBeDisabled();
    }

    const user = userEvent.setup();

    await user.click(day(5));
    await user.click(day(20));
    expect(onChange.mock.calls).toEqual([['2026-10-05'], ['2026-10-20']]);
  });

  it('intersects the inclusive range limit with the date limits in either direction', async () => {
    const onChange = jest.fn();

    render(
      <DatePicker {...bounds} mode="range" maxRangeDays={7} onChange={onChange}>
        <DatePicker.Calendar
          theme={DatePickerCalendarTheme}
          labels={englishLabels}
        />
      </DatePicker>
    );
    const user = userEvent.setup();

    await user.click(day(10));
    expect(day(5)).toBeEnabled();
    expect(day(16)).toBeEnabled();
    expect(day(17)).toBeDisabled();
    fireEvent.click(day(17));
    expect(onChange).not.toHaveBeenCalled();
    await user.click(day(16));
    await user.click(day(19));
    expect(day(13)).toBeEnabled();
    expect(day(12)).toBeDisabled();
    await user.click(day(13));
    expect(onChange.mock.calls).toEqual([
      [{ start: '2026-10-10', end: '2026-10-16' }],
      [{ start: '2026-10-13', end: '2026-10-19' }],
    ]);
  });

  it.each([
    ['minDate is later than maxDate', { minDate: '2026-11-15' }],
    ['minDate is impossible', { minDate: '2026-02-30' }],
    ['maxDate is impossible', { maxDate: '2026-02-30' }],
    ['maxRangeDays is below one', { maxRangeDays: 0 }],
    ['maxRangeDays is fractional', { maxRangeDays: 1.5 }],
  ])('has no selectable day when %s', (_, limits) => {
    const view = (props: object) => (
      <DatePicker {...bounds} mode="range" {...props}>
        <DatePicker.Calendar
          theme={DatePickerCalendarTheme}
          labels={englishLabels}
        />
      </DatePicker>
    );
    const { rerender } = render(view({}));
    const selectable = () =>
      screen.getByRole('grid').querySelectorAll('button:enabled');

    expect(selectable()).toHaveLength(16);
    rerender(view(limits));
    expect(selectable()).toHaveLength(0);
  });

  it('cancels an excluded range start and permits a one-day range', async () => {
    const onChange = jest.fn();
    const view = (minDate: string, maxRangeDays: number) => (
      <DatePicker
        {...bounds}
        minDate={minDate}
        mode="range"
        maxRangeDays={maxRangeDays}
        onChange={onChange}
      >
        <DatePicker.Calendar
          theme={DatePickerCalendarTheme}
          labels={englishLabels}
        />
      </DatePicker>
    );
    const { rerender } = render(view(bounds.minDate, 7));
    const user = userEvent.setup();

    await user.click(day(10));
    rerender(view('2026-10-15', 1));
    await user.click(day(15));
    expect(day(16)).toBeDisabled();
    expect(onChange).not.toHaveBeenCalled();
    await user.click(day(15));
    expect(onChange).toHaveBeenCalledWith({
      start: '2026-10-15',
      end: '2026-10-15',
    });
  });

  it.each([
    ['moves maxDate before it', { maxDate: '2026-10-08' }],
    ['leaves no day to select', { minDate: '2026-11-15' }],
  ])('drops the first day of a range when the owner %s', async (_, limits) => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    const view = (props: object) => (
      <DatePicker {...bounds} mode="range" onChange={onChange} {...props}>
        <DatePicker.Calendar
          theme={DatePickerCalendarTheme}
          labels={englishLabels}
          defaultVisibleDate="2026-10-10"
        />
      </DatePicker>
    );
    const { rerender } = render(view({}));

    await user.click(day(10));
    rerender(view(limits));
    rerender(view({}));
    await user.click(day(15));
    expect(onChange).not.toHaveBeenCalled();
    await user.click(day(16));
    expect(onChange.mock.calls).toEqual([
      [{ start: '2026-10-15', end: '2026-10-16' }],
    ]);
  });

  it('counts the range limit in calendar days across months and years', async () => {
    const user = userEvent.setup();

    render(
      <DatePicker
        mode="range"
        maxRangeDays={90}
        defaultValue={{ start: '2026-12-31', end: '2026-12-31' }}
      >
        <DatePicker.Calendar
          theme={DatePickerCalendarTheme}
          labels={englishLabels}
        />
      </DatePicker>
    );
    await user.click(screen.getByRole('button', { name: '2026-12-31' }));

    for (let month = 0; month < 3; month++) {
      await user.click(screen.getByRole('button', { name: 'Next month' }));
    }

    expect(screen.getByRole('button', { name: '2027-03-30' })).toBeEnabled();
    expect(screen.getByRole('button', { name: '2027-03-31' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next month' })).toBeDisabled();
  });

  it('drops a started range when the owner changes the value', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    const view = (end: string) => (
      <DatePicker
        mode="range"
        value={{ start: '2026-10-06', end }}
        onChange={onChange}
      >
        <DatePicker.Calendar
          theme={DatePickerCalendarTheme}
          labels={englishLabels}
        />
      </DatePicker>
    );
    const { rerender } = render(view('2026-10-10'));

    await user.click(day(12));
    rerender(view('2026-10-11'));
    await user.click(day(20));
    expect(onChange).not.toHaveBeenCalled();
    await user.click(day(15));
    expect(onChange.mock.calls).toEqual([
      [{ start: '2026-10-15', end: '2026-10-20' }],
    ]);
  });

  it('falls back to an empty selection, Monday and the default format on values outside the types', () => {
    const view = (
      props: object,
      valueProps: object,
      calendarProps: object = {}
    ) => (
      <DatePicker mode="range" {...props}>
        <DatePicker.Button theme={DatePickerButtonTheme}>
          Period <DatePicker.Value {...valueProps} />
        </DatePicker.Button>
        <DatePicker.Calendar
          theme={DatePickerCalendarTheme}
          labels={englishLabels}
          defaultVisibleDate="2026-10-06"
          {...calendarProps}
        />
      </DatePicker>
    );
    const range = { start: '2026-10-06', end: '2026-10-10' };
    const { rerender } = render(
      view({ value: { start: range.end, end: range.start } }, {})
    );

    expect(screen.getByRole('button', { name: 'Period' })).toBeVisible();
    expect(screen.queryAllByRole('gridcell', { selected: true })).toEqual([]);

    for (const weekStart of [7, -1, 1.5]) {
      rerender(view({ value: range }, { format: 'D MMM' }, { weekStart }));
      expect(
        screen.getByText('Mo').parentElement?.firstChild
      ).toHaveTextContent('Mo');
    }

    expect(
      screen.getByRole('button', { name: 'Period 06.10.2026 - 10.10.2026' })
    ).toBeVisible();
    expect(screen.getAllByRole('gridcell', { selected: true })).toHaveLength(5);
  });

  it('uses the configured week for Home and End', async () => {
    const onChange = jest.fn();
    const view = (weekStart: 0 | 1 | 6 | undefined) => (
      <DatePicker defaultValue="2026-10-07" onChange={onChange}>
        <DatePicker.Calendar
          theme={DatePickerCalendarTheme}
          labels={englishLabels}
          weekStart={weekStart}
          captionFormat="month"
        />
      </DatePicker>
    );
    const { rerender } = render(view(undefined));

    expect(screen.getByRole('grid', { name: 'October 2026' })).toBeVisible();
    expect(screen.getByText('October', { exact: true })).toBeVisible();
    const user = userEvent.setup();

    for (const [start, first, last] of [
      [undefined, 5, 11],
      [0, 4, 10],
      [6, 3, 9],
    ] as const) {
      rerender(view(start));
      act(() => day(7).focus());
      await user.keyboard('{Home}');
      expect(day(first)).toHaveFocus();
      await user.keyboard('{End}');
      expect(day(last)).toHaveFocus();
    }

    rerender(view(1));
    const previousDayButton = day(11);

    act(() => previousDayButton.focus());
    await user.keyboard('{Enter}');
    expect(onChange.mock.calls).toEqual([['2026-10-11']]);
    rerender(view(0));
    expect(day(11)).toHaveFocus();
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('moves by a week with the vertical arrows and by a month with Page Up', async () => {
    const user = userEvent.setup();

    render(
      <DatePicker defaultValue="2026-10-15">
        <DatePicker.Calendar
          theme={DatePickerCalendarTheme}
          labels={englishLabels}
        />
      </DatePicker>
    );
    day(15).focus();
    await user.keyboard('{ArrowDown}');
    expect(day(22)).toHaveFocus();
    await user.keyboard('{ArrowUp}{ArrowUp}');
    expect(day(8)).toHaveFocus();
    await user.keyboard('{PageUp}');
    expect(screen.getByRole('button', { name: '2026-09-08' })).toHaveFocus();
  });

  it('lets onKeyDownCapture of the consumer cancel the key', async () => {
    const user = userEvent.setup();
    const handleKeyDown = jest.fn((event: KeyboardEvent) =>
      event.preventDefault()
    );

    render(
      <DatePicker defaultValue="2026-10-15">
        <DatePicker.Calendar
          theme={DatePickerCalendarTheme}
          labels={englishLabels}
          onKeyDownCapture={handleKeyDown}
        />
      </DatePicker>
    );
    act(() => day(15).focus());
    await user.keyboard('{ArrowRight}');
    expect(handleKeyDown).toHaveBeenCalledTimes(1);
    expect(day(15)).toHaveFocus();
    handleKeyDown.mockImplementation(() => undefined);
    await user.keyboard('{ArrowRight}');
    expect(day(16)).toHaveFocus();
  });

  it('leaves the arrows with a modifier to the browser', async () => {
    render(
      <DatePicker defaultValue="2026-10-15">
        <DatePicker.Calendar
          theme={DatePickerCalendarTheme}
          labels={englishLabels}
        />
      </DatePicker>
    );
    day(15).focus();

    for (const modifier of ['altKey', 'ctrlKey', 'metaKey']) {
      expect(
        fireEvent.keyDown(day(15), { key: 'ArrowLeft', [modifier]: true })
      ).toBe(true);
      expect(day(15)).toHaveFocus();
    }

    expect(fireEvent.keyDown(day(15), { key: 'ArrowLeft' })).toBe(false);
    expect(day(14)).toHaveFocus();
  });

  it('selects nothing by the Enter of a field that returns focus to a day', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();

    render(
      <DatePicker defaultValue="2026-10-15" onChange={onChange}>
        <DatePicker.Calendar
          theme={DatePickerCalendarTheme}
          labels={englishLabels}
          onKeyDown={() => screen.getByRole('textbox').focus()}
        />
        <input aria-label="Time" onKeyDown={() => day(15).focus()} />
      </DatePicker>
    );
    act(() => day(15).focus());
    await user.keyboard('{Enter}');
    expect(screen.getByRole('textbox')).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(day(15)).toHaveFocus();
    expect(onChange).not.toHaveBeenCalled();
    await user.click(day(16));
    expect(onChange.mock.calls).toEqual([['2026-10-16']]);
  });

  it('moves from the active day after a click on an unavailable day', async () => {
    const user = userEvent.setup();

    render(
      <DatePicker defaultValue="2026-10-15">
        <DatePicker.Calendar
          theme={DatePickerCalendarTheme}
          labels={englishLabels}
        />
      </DatePicker>
    );
    await user.click(screen.getByRole('button', { name: '2026-09-28' }));
    expect(screen.getByRole('grid')).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(day(16)).toHaveFocus();
  });

  it('moves from the day that a press without a click has focused', async () => {
    const user = userEvent.setup();

    render(
      <DatePicker defaultValue="2026-10-06">
        <DatePicker.Calendar
          theme={DatePickerCalendarTheme}
          labels={englishLabels}
        />
      </DatePicker>
    );
    await user.pointer([
      { keys: '[MouseLeft>]', target: day(5) },
      { keys: '[/MouseLeft]', target: document.body },
    ]);
    expect(day(5)).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(day(6)).toHaveFocus();
  });

  it.each<[string, string, string, number]>([
    ['the value', '2026-11-05', '2026-11-20', 5],
    ['maxDate', '2026-10-06', '2026-10-31', 6],
  ])(
    'moves focus from the month arrow to the active day when %s disables the arrow',
    (_, value, maxDate, activeDay) => {
      const view = (props: { value: string; maxDate: string }) => (
        <DatePicker {...props}>
          <DatePicker.Calendar
            theme={DatePickerCalendarTheme}
            labels={englishLabels}
          />
        </DatePicker>
      );
      const { rerender } = render(
        view({ value: '2026-10-06', maxDate: '2026-11-20' })
      );
      const next = screen.getByRole('button', { name: 'Next month' });

      act(() => next.focus());
      rerender(view({ value, maxDate }));
      expect(next).toBeDisabled();
      expect(
        screen.getByRole('button', {
          name: `${value.slice(0, 7)}-0${activeDay}`,
        })
      ).toHaveFocus();
    }
  );

  it('leaves focus in another control when a month arrow is disabled later', async () => {
    const user = userEvent.setup();
    const view = (maxDate: string) => (
      <>
        <DatePicker defaultValue="2026-10-15" maxDate={maxDate}>
          <DatePicker.Calendar
            theme={DatePickerCalendarTheme}
            labels={englishLabels}
          />
        </DatePicker>
        <input aria-label="Note" />
      </>
    );
    const { rerender } = render(view('2026-12-20'));

    await user.click(screen.getByRole('button', { name: 'Next month' }));
    await user.click(screen.getByRole('textbox', { name: 'Note' }));
    rerender(view('2026-11-20'));
    expect(screen.getByRole('button', { name: 'Next month' })).toBeDisabled();
    expect(screen.getByRole('textbox', { name: 'Note' })).toHaveFocus();
  });

  it('gives the application a completed inline range and drops a started one on Escape', async () => {
    const user = userEvent.setup();
    const handleApply = jest.fn();

    const Editor = () => {
      const [draft, setDraft] = useState<DatePickerRange | null>(null);

      return (
        <DatePicker
          mode="range"
          value={draft}
          onChange={(range) => setDraft(range)}
        >
          <DatePicker.Calendar
            theme={DatePickerCalendarTheme}
            labels={englishLabels}
            defaultVisibleDate="2026-10-05"
          />
          <button type="button" onClick={() => handleApply(draft)}>
            Done
          </button>
        </DatePicker>
      );
    };

    render(<Editor />);
    const selected = () =>
      screen
        .getAllByRole('gridcell')
        .filter((cell) => cell.getAttribute('aria-selected') === 'true');

    await user.click(day(6));
    expect(selected()).toHaveLength(1);
    expect(screen.getByRole('grid')).toHaveAttribute(
      'aria-multiselectable',
      'true'
    );
    expect(fireEvent.keyDown(day(6), { key: 'Escape' })).toBe(false);
    expect(selected()).toHaveLength(0);
    expect(fireEvent.keyDown(day(6), { key: 'Escape' })).toBe(true);
    await user.click(day(12));
    await user.click(day(14));
    expect(selected()).toHaveLength(3);
    await user.click(screen.getByRole('button', { name: 'Done' }));
    expect(handleApply).toHaveBeenCalledWith({
      start: '2026-10-12',
      end: '2026-10-14',
    });
  });

  describe('with a fixed today', () => {
    const activeDay = () =>
      screen
        .getByRole('grid')
        .querySelector('button[tabindex="0"]')
        ?.getAttribute('data-day');

    beforeEach(() => {
      jest.useFakeTimers({
        now: new Date(2026, 11, 23, 12),
        advanceTimers: true,
      });
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it.each([undefined, '2026-12-20'])(
      'marks today for screen readers with maxDate %s',
      (maxDate) => {
        render(
          <DatePicker maxDate={maxDate}>
            <DatePicker.Calendar
              theme={DatePickerCalendarTheme}
              labels={englishLabels}
            />
          </DatePicker>
        );
        const current = document.querySelectorAll('[aria-current="date"]');

        expect(current).toHaveLength(1);
        expect(current[0]).toHaveAttribute('data-day', '2026-12-23');
      }
    );

    it.each([
      {
        name: 'the date',
        date: '2026-10-06',
        props: {},
        day: '2026-10-06',
        month: 'October 2026',
      },
      {
        name: 'today without it',
        date: undefined,
        props: {},
        day: '2026-12-23',
        month: 'December 2026',
      },
      {
        name: 'today when it is impossible',
        date: '2026-02-30',
        props: {},
        day: '2026-12-23',
        month: 'December 2026',
      },
      {
        name: 'minDate when it is earlier',
        date: '2026-10-06',
        props: { minDate: '2027-01-05' },
        day: '2027-01-05',
        month: 'January 2027',
      },
      {
        name: 'maxDate when it is later',
        date: '2027-05-01',
        props: { maxDate: '2026-11-20' },
        day: '2026-11-20',
        month: 'November 2026',
      },
      {
        name: 'the selected date',
        date: '2026-10-06',
        props: { defaultValue: '2026-03-15' },
        day: '2026-03-15',
        month: 'March 2026',
      },
    ])('opens on $name', ({ date, props, day: expectedDay, month }) => {
      render(
        <DatePicker {...props}>
          <DatePicker.Calendar
            theme={DatePickerCalendarTheme}
            labels={englishLabels}
            defaultVisibleDate={date}
          />
        </DatePicker>
      );

      expect(screen.getByRole('grid', { name: month })).toBeVisible();
      expect(activeDay()).toBe(expectedDay);
      expect(
        screen.queryAllByRole('gridcell', { selected: true })
      ).toHaveLength('defaultValue' in props ? 1 : 0);
    });

    it('opens on the start of a selected range before defaultVisibleDate', () => {
      render(
        <DatePicker
          mode="range"
          defaultValue={{ start: '2026-01-10', end: '2026-04-01' }}
        >
          <DatePicker.Calendar
            theme={DatePickerCalendarTheme}
            labels={englishLabels}
            defaultVisibleDate="2026-10-06"
          />
        </DatePicker>
      );

      expect(activeDay()).toBe('2026-01-10');
    });

    it('reads defaultVisibleDate on every opening of the popup and selects nothing', async () => {
      const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
      const onChange = jest.fn();
      const view = (date: string) => (
        <DatePicker onChange={onChange}>
          <DatePicker.Trigger>Open</DatePicker.Trigger>
          <DatePicker.Content aria-label="Dates" theme={DatePickerContentTheme}>
            <DatePicker.Calendar
              theme={DatePickerCalendarTheme}
              labels={englishLabels}
              defaultVisibleDate={date}
            />
          </DatePicker.Content>
        </DatePicker>
      );
      const { rerender } = render(view('2026-10-06'));
      const trigger = screen.getByRole('button', { name: 'Open' });

      await user.click(trigger);
      expect(screen.getByLabelText('2026-10-06')).toHaveFocus();
      await user.keyboard('{PageDown}{PageDown}{Escape}');
      await user.click(trigger);
      expect(screen.getByLabelText('2026-10-06')).toHaveFocus();
      rerender(view('2027-02-10'));
      expect(screen.getByLabelText('2026-10-06')).toHaveFocus();
      await user.keyboard('{Escape}');
      await user.click(trigger);
      expect(screen.getByLabelText('2027-02-10')).toHaveFocus();
      expect(onChange).not.toHaveBeenCalled();
      await user.keyboard('{Enter}');
      expect(onChange.mock.calls).toEqual([['2027-02-10']]);
    });

    it('returns an inline calendar to defaultVisibleDate after its value is reset', () => {
      const view = (value: string | null) => (
        <DatePicker value={value}>
          <DatePicker.Calendar
            theme={DatePickerCalendarTheme}
            labels={englishLabels}
            defaultVisibleDate="2026-10-06"
          />
        </DatePicker>
      );
      const { rerender } = render(view('2026-03-15'));

      expect(activeDay()).toBe('2026-03-15');
      rerender(view(null));
      expect(activeDay()).toBe('2026-10-06');
    });
  });

  describe('onVisibleMonthChange', () => {
    it('reports the month on every opening of the popup and on every change', async () => {
      const user = userEvent.setup();
      const onVisibleMonthChange = jest.fn();

      render(
        <DatePicker>
          <DatePicker.Trigger>Open</DatePicker.Trigger>
          <DatePicker.Content aria-label="Dates" theme={DatePickerContentTheme}>
            <DatePicker.Calendar
              theme={DatePickerCalendarTheme}
              labels={englishLabels}
              defaultVisibleDate="2026-12-10"
              onVisibleMonthChange={onVisibleMonthChange}
            />
          </DatePicker.Content>
        </DatePicker>
      );

      const trigger = screen.getByRole('button', { name: 'Open' });

      expect(onVisibleMonthChange).not.toHaveBeenCalled();
      await user.click(trigger);
      expect(onVisibleMonthChange.mock.calls).toEqual([['2026-12']]);
      await user.keyboard('{ArrowRight}');
      expect(onVisibleMonthChange).toHaveBeenCalledTimes(1);
      await user.keyboard('{PageDown}');
      await user.click(
        screen.getByRole('button', { name: englishLabels.nextMonth })
      );
      await user.keyboard('{Escape}');
      expect(onVisibleMonthChange.mock.calls).toEqual([
        ['2026-12'],
        ['2027-01'],
        ['2027-02'],
      ]);
      await user.click(trigger);
      expect(onVisibleMonthChange).toHaveBeenCalledTimes(4);
      expect(onVisibleMonthChange).toHaveBeenLastCalledWith('2026-12');
    });

    it('reports the month of a new value and of new limits', () => {
      const onVisibleMonthChange = jest.fn();
      const view = (props: { value: string | null; minDate?: string }) => (
        <DatePicker {...props}>
          <DatePicker.Calendar
            theme={DatePickerCalendarTheme}
            labels={englishLabels}
            defaultVisibleDate="2026-10-06"
            onVisibleMonthChange={onVisibleMonthChange}
          />
        </DatePicker>
      );
      const { rerender } = render(view({ value: '2026-03-15' }));

      rerender(view({ value: '2026-03-20' }));
      rerender(view({ value: '2026-05-01' }));
      rerender(view({ value: null }));
      rerender(view({ value: null, minDate: '2027-01-05' }));
      expect(onVisibleMonthChange.mock.calls).toEqual([
        ['2026-03'],
        ['2026-05'],
        ['2026-10'],
        ['2027-01'],
      ]);
    });

    it('reports a month once in StrictMode and with a new callback', () => {
      const onVisibleMonthChange = jest.fn();
      const view = () => (
        <StrictMode>
          <DatePicker>
            <DatePicker.Calendar
              theme={DatePickerCalendarTheme}
              labels={englishLabels}
              defaultVisibleDate="2026-10-06"
              onVisibleMonthChange={(month) => onVisibleMonthChange(month)}
            />
          </DatePicker>
        </StrictMode>
      );
      const { rerender } = render(view());

      rerender(view());
      expect(onVisibleMonthChange.mock.calls).toEqual([['2026-10']]);
    });
  });
});
