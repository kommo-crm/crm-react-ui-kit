import '@testing-library/jest-dom';
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { DatePicker, DatePickerPrimaryTheme } from '..';

const bounds = {
  minDate: '2026-10-05',
  maxDate: '2026-10-20',
};
const base = { theme: DatePickerPrimaryTheme, locale: 'en-US' };
const day = (number: number) =>
  screen.getByLabelText(`October ${number}, 2026`, { selector: 'button' });

describe('DatePicker.Calendar', () => {
  it('uses the supplied Spanish heading and formats full dates with the locale', () => {
    render(
      <DatePicker
        {...base}
        defaultValue="2026-01-05"
        locale="es-ES"
        monthNames={['Enero']}
      >
        <DatePicker.Calendar captionFormat="month" />
      </DatePicker>
    );
    expect(screen.getByText('Enero')).toBeVisible();
    expect(
      screen.getByRole('button', { name: '5 de enero de 2026' })
    ).toBeEnabled();
  });

  it('keeps the month suffix once when the translation includes it', () => {
    render(
      <DatePicker
        {...base}
        defaultValue="2026-01-07"
        locale="ja"
        monthNames={['一月']}
      >
        <DatePicker.Calendar captionFormat="month" />
      </DatePicker>
    );
    expect(screen.getByText('一月')).toBeVisible();
    expect(screen.getByRole('grid', { name: '2026年一月' })).toBeVisible();
    expect(screen.getByRole('button', { name: '2026年1月7日' })).toBeEnabled();
  });

  it('applies supplied names by calendar index and preserves the locale for missing entries', async () => {
    const weekdays = ['Sun.', 'Mon.', 'Tue.', 'Wed.', 'Thu.', 'Fri.', 'Sat.'];
    const months = Array.from({ length: 12 }, (_, i) => `Month ${i + 1}`);
    const view = (weekStart: 1 | 6, monthNames: string[]) => (
      <DatePicker
        {...base}
        defaultValue="2026-12-31"
        locale="en-GB"
        monthNames={monthNames}
        weekdayNames={weekdays}
        weekStart={weekStart}
      >
        <DatePicker.Calendar captionFormat="month" />
      </DatePicker>
    );
    const { rerender } = render(view(6, months));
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
    expect(
      screen.getByRole('button', { name: '31 December 2026' })
    ).toBeEnabled();
    await userEvent
      .setup()
      .click(screen.getByRole('button', { name: 'Next month' }));
    expect(screen.getByRole('grid', { name: 'Month 1 2027' })).toBeVisible();

    rerender(view(1, []));
    expect(headers()).toEqual([...weekdays.slice(1), weekdays[0]]);
    expect(screen.getByRole('grid', { name: 'January 2027' })).toBeVisible();
  });

  it('includes both limits and blocks navigation outside the available months', async () => {
    const onChange = jest.fn();

    render(
      <DatePicker
        {...base}
        {...bounds}
        defaultValue="2026-10-04"
        onChange={onChange}
      >
        <DatePicker.Calendar />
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
      <DatePicker
        {...base}
        {...bounds}
        mode="range"
        maxRangeDays={7}
        onChange={onChange}
      >
        <DatePicker.Calendar />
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

  it('cancels an excluded range start and permits a one-day range', async () => {
    const onChange = jest.fn();
    const view = (minDate: string, maxRangeDays: number) => (
      <DatePicker
        {...base}
        {...bounds}
        minDate={minDate}
        mode="range"
        maxRangeDays={maxRangeDays}
        onChange={onChange}
      >
        <DatePicker.Calendar />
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
    rerender(view('2026-11-15', 1));
    expect(screen.getByRole('grid').querySelector('button:enabled')).toBeNull();
    rerender(view(bounds.minDate, 0));
    expect(screen.getByRole('grid').querySelector('button:enabled')).toBeNull();
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('uses the configured week for Home and End independently of the display locale', async () => {
    const onChange = jest.fn();
    const view = (weekStart: 0 | 1 | 6 | undefined, locale: string) => (
      <DatePicker
        {...base}
        weekStart={weekStart}
        locale={locale}
        defaultValue="2026-10-07"
        onChange={onChange}
      >
        <DatePicker.Calendar captionFormat="month" />
      </DatePicker>
    );
    const { rerender } = render(view(undefined, 'en-US'));

    expect(screen.getByRole('grid', { name: 'October 2026' })).toBeVisible();
    expect(screen.getByText('October', { exact: true })).toBeVisible();
    const user = userEvent.setup();

    for (const [start, first, last] of [
      [undefined, 5, 11],
      [0, 4, 10],
      [6, 3, 9],
    ] as const) {
      rerender(view(start, 'en-US'));
      day(7).focus();
      await user.keyboard('{Home}');
      expect(day(first)).toHaveFocus();
      await user.keyboard('{End}');
      expect(day(last)).toHaveFocus();
    }

    rerender(view(1, 'en-US'));
    const previousDayButton = day(11);

    previousDayButton.focus();
    await user.keyboard('{Enter}');
    onChange.mockClear();
    rerender(view(0, 'en-US'));
    expect(previousDayButton.isConnected).toBe(false);
    expect(day(11)).toHaveFocus();
    rerender(view(0, 'fr'));
    expect(screen.getByRole('grid', { name: 'octobre 2026' })).toBeVisible();
    expect(document.activeElement).toHaveAttribute('data-day', '2026-10-11');
    expect(onChange).not.toHaveBeenCalled();
  });
});
