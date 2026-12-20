import React from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';

import { DatePicker, DatePickerPrimaryTheme } from '..';

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <DatePicker theme={DatePickerPrimaryTheme} defaultValue="2024-02-29">
    {children}
  </DatePicker>
);

describe('DatePicker', () => {
  itFollowsComponentContract({
    component: DatePicker,
    displayName: 'DatePicker',
    props: { theme: DatePickerPrimaryTheme, children: null },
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

    const field = (open: boolean) => {
      return (
        <DatePicker
          theme={DatePickerPrimaryTheme}
          mode="range"
          isOpen={open}
          defaultValue={{ start: '2024-02-01', end: '2024-02-02' }}
          onOpen={onOpen}
          onChange={onChange}
        >
          <DatePicker.Trigger asChild>
            <DatePicker.Input aria-label="Period" />
          </DatePicker.Trigger>
          <DatePicker.Popup id="period-dialog">
            <DatePicker.Calendar lang="en" />
          </DatePicker.Popup>
        </DatePicker>
      );
    };

    const { rerender } = render(field(true));
    const toggle = screen.getByRole('button', { name: 'Period' });

    expect(toggle).toHaveAttribute('aria-controls', 'period-dialog');
    await user.click(screen.getByRole('button', { name: 'February 12, 2024' }));
    await user.keyboard('{Escape}');
    expect(onOpen.mock.calls).toEqual([[false]]);
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeVisible();
    expect(
      screen.getByRole('button', { name: 'February 12, 2024' })
    ).toHaveFocus();
    rerender(field(false));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(toggle).toHaveFocus();
    await user.click(toggle);
    expect(onOpen).toHaveBeenLastCalledWith(true);
    rerender(field(true));
    await user.click(screen.getByRole('button', { name: 'February 15, 2024' }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('closes when Tab leaves the popup without taking focus back from the next control', async () => {
    const user = userEvent.setup();

    render(
      <DatePicker
        theme={DatePickerPrimaryTheme}
        isDefaultOpen
        defaultValue="2024-02-29"
      >
        <DatePicker.Trigger>Open</DatePicker.Trigger>
        <DatePicker.Popup>
          <DatePicker.Calendar lang="en" />
        </DatePicker.Popup>
      </DatePicker>
    );
    render(<button type="button">Next</button>);
    expect(
      screen.getByRole('button', { name: 'February 29, 2024' })
    ).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('dismisses only the nested picker on Escape', async () => {
    const user = userEvent.setup();

    render(
      <DatePicker theme={DatePickerPrimaryTheme} isDefaultOpen>
        <DatePicker.Trigger>Outer</DatePicker.Trigger>
        <DatePicker.Popup aria-label="Outer calendar">
          <DatePicker theme={DatePickerPrimaryTheme}>
            <DatePicker.Trigger>Inner</DatePicker.Trigger>
            <DatePicker.Popup aria-label="Inner calendar">
              <DatePicker.Calendar />
            </DatePicker.Popup>
          </DatePicker>
        </DatePicker.Popup>
      </DatePicker>
    );
    await user.click(screen.getByRole('button', { name: 'Inner' }));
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
        theme={DatePickerPrimaryTheme}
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
    expect(
      screen.getByRole('button', { name: 'Period' })
    ).toHaveAccessibleDescription('01.02.2024 - 02.02.2024');
  });

  it('formats valid dates, keeps the field empty for invalid values and ignores typing', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    const field = (
      date: string,
      mask: React.ComponentProps<typeof DatePicker.Input>['mask']
    ) => (
      <DatePicker
        theme={DatePickerPrimaryTheme}
        value={date}
        onChange={onChange}
      >
        <DatePicker.Input
          aria-label="Travel date"
          mask={mask}
          aria-describedby="tip"
        >
          <DatePicker.Input.Value />
        </DatePicker.Input>
        <span id="tip">Check out</span>
      </DatePicker>
    );
    const { rerender } = render(field('2024-02-31', 'DD.MM.YYYY'));
    const input = screen.getByRole('button', { name: 'Travel date' });

    expect(input).toHaveTextContent('');
    expect(input).toHaveAccessibleDescription('Check out');

    for (const [mask, expected] of [
      ['DD.MM.YYYY', '29.02.2024'],
      ['DD/MM/YYYY', '29/02/2024'],
      ['MM/DD/YYYY', '02/29/2024'],
      ['YYYY/MM/DD', '2024/02/29'],
      ['YYYY-MM-DD', '2024-02-29'],
    ] as const) {
      rerender(field('2024-02-29', mask));
      expect(input).toHaveAccessibleDescription('Check out ' + expected);
    }

    input.focus();
    await user.keyboard('abc123');
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(input).toHaveAccessibleDescription('Check out 2024-02-29');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('composes the trigger with a custom button, honors cancellation and restores focus on selection', async () => {
    const user = userEvent.setup();
    const ref = React.createRef<HTMLButtonElement>();
    const field = (cancel: boolean) => (
      <DatePicker theme={DatePickerPrimaryTheme} defaultValue="2024-02-29">
        <DatePicker.Trigger asChild>
          <button
            ref={ref}
            onClick={(event) => {
              if (cancel) {
                event.preventDefault();
              }
            }}
          >
            Schedule
          </button>
        </DatePicker.Trigger>
        <DatePicker.Popup>
          <DatePicker.Calendar lang="en" />
        </DatePicker.Popup>
      </DatePicker>
    );
    const { rerender } = render(field(true));
    const trigger = screen.getByRole('button', { name: 'Schedule' });

    expect(ref.current).toBe(trigger);
    await user.click(trigger);
    expect(screen.queryByRole('dialog')).toBeNull();
    rerender(field(false));
    await user.keyboard(' ');
    expect(
      screen.getByRole('button', { name: 'February 29, 2024' })
    ).toHaveFocus();
    await user.keyboard('{ArrowLeft}{Enter}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(trigger).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(
      screen.getByRole('button', { name: 'February 28, 2024' })
    ).toHaveFocus();
  });

  it('moves keyboard focus across months, clamps leap days and selects with Enter', async () => {
    const user = userEvent.setup();

    render(
      <DatePicker theme={DatePickerPrimaryTheme} defaultValue="2024-01-31">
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
    expect(
      screen.getByRole('button', { name: 'Day' })
    ).toHaveAccessibleDescription('01.03.2024');
    expect(screen.getAllByRole('gridcell')).toHaveLength(42);
  });
});
