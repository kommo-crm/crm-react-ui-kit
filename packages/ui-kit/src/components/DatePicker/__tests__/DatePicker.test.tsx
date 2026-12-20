import React from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';

import { DatePicker, DatePickerTheme } from '..';

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <DatePicker theme={DatePickerTheme} defaultValue="2024-02-29">
    {children}
  </DatePicker>
);

describe('DatePicker', () => {
  itFollowsComponentContract({
    component: DatePicker,
    displayName: 'DatePicker',
    props: { theme: DatePickerTheme, children: null },
  });
  itFollowsComponentContract({
    component: DatePicker.Input,
    displayName: 'DatePicker.Input',
    props: {},
    wrapper,
  });
  itFollowsComponentContract({
    component: DatePicker.Calendar,
    displayName: 'DatePicker.Calendar',
    props: {},
    wrapper,
  });

  it('allows a controlled popup to stay open and cancels the pending range on dismissal', async () => {
    const user = userEvent.setup();
    const onOpen = jest.fn();
    const onChange = jest.fn();

    function field(open: boolean) {
      return (
        <DatePicker
          theme={DatePickerTheme}
          mode="range"
          isOpen={open}
          defaultValue={{ start: '2024-02-01', end: '2024-02-02' }}
          onOpen={onOpen}
          onChange={onChange}
        >
          <DatePicker.Input aria-label="Period" />
          <DatePicker.Popup id="period-dialog">
            <DatePicker.Calendar lang="en" />
          </DatePicker.Popup>
        </DatePicker>
      );
    }

    const { rerender } = render(field(true));
    const toggle = screen.getByRole('button', { name: 'Toggle calendar' });

    expect(toggle).toHaveAttribute('aria-controls', 'period-dialog');
    await user.click(screen.getByRole('button', { name: 'February 12, 2024' }));
    await user.keyboard('{Escape}');
    expect(onOpen.mock.calls).toEqual([[false]]);
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeVisible();
    rerender(field(false));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('textbox')).toHaveFocus();
    await user.click(toggle);
    expect(onOpen).toHaveBeenLastCalledWith(true);
    rerender(field(true));
    await user.click(screen.getByRole('button', { name: 'February 15, 2024' }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('dismisses only the nested picker on Escape', async () => {
    const user = userEvent.setup();

    render(
      <DatePicker theme={DatePickerTheme} isDefaultOpen>
        <DatePicker.Input aria-label="Outer" />
        <DatePicker.Popup aria-label="Outer calendar">
          <DatePicker theme={DatePickerTheme}>
            <DatePicker.Input aria-label="Inner" />
            <DatePicker.Popup aria-label="Inner calendar">
              <DatePicker.Calendar />
            </DatePicker.Popup>
          </DatePicker>
        </DatePicker.Popup>
      </DatePicker>
    );
    await user.click(screen.getByRole('textbox', { name: 'Inner' }));
    expect(screen.getAllByRole('dialog')).toHaveLength(2);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Inner calendar' })).toBeNull();
    expect(
      screen.getByRole('dialog', { name: 'Outer calendar' })
    ).toBeVisible();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('commits a sorted range only after the second day and keeps a controlled value', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();

    render(
      <DatePicker
        mode="range"
        theme={DatePickerTheme}
        value={{ start: '2024-02-01', end: '2024-02-02' }}
        onChange={onChange}
      >
        <DatePicker.Input aria-label="Period" />
        <DatePicker.Calendar lang="en" />
      </DatePicker>
    );
    const grid = within(screen.getByRole('grid'));

    await user.click(grid.getByRole('button', { name: 'February 20, 2024' }));
    expect(onChange).not.toHaveBeenCalled();
    await user.click(grid.getByRole('button', { name: 'February 15, 2024' }));
    expect(onChange.mock.calls).toEqual([
      [{ start: '2024-02-15', end: '2024-02-20' }],
    ]);
    expect(screen.getByRole('textbox')).toHaveValue('01.02.2024 - 02.02.2024');
  });

  it('validates typed dates and updates the calendar on commit', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();

    render(
      <DatePicker
        theme={DatePickerTheme}
        defaultValue="2024-01-31"
        onChange={onChange}
      >
        <DatePicker.Input aria-label="Travel date" />
        <DatePicker.Calendar lang="en" />
      </DatePicker>
    );
    const input = screen.getByRole('textbox');

    await user.clear(input);
    await user.type(input, '31.02.2024{Enter}');
    expect(input).toHaveValue('31.01.2024');
    expect(onChange).not.toHaveBeenCalled();
    await user.clear(input);
    await user.type(input, '29.02.2024{Enter}');
    expect(onChange).toHaveBeenCalledWith('2024-02-29');
    expect(screen.getByRole('grid', { name: 'February 2024' })).toBeVisible();
    await user.clear(input);
    await user.click(document.body);
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it('moves keyboard focus across months, clamps leap days and selects with Enter', async () => {
    const user = userEvent.setup();

    render(
      <DatePicker theme={DatePickerTheme} defaultValue="2024-01-31">
        <DatePicker.Input aria-label="Day" />
        <DatePicker.Calendar lang="en" />
      </DatePicker>
    );
    screen.getByRole('button', { name: 'January 31, 2024' }).focus();
    await user.keyboard('{PageDown}');
    expect(
      screen.getByRole('button', { name: 'February 29, 2024' })
    ).toHaveFocus();
    await user.keyboard('{ArrowRight}{Enter}');
    expect(screen.getByRole('textbox')).toHaveValue('01.03.2024');
    expect(screen.getAllByRole('gridcell')).toHaveLength(42);
  });
});
