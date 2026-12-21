import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';

import { DatePicker, DatePickerPrimaryTheme } from '..';

const wrapper = ({ children }: React.PropsWithChildren) => (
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
            <DatePicker.Calendar />
          </DatePicker.Popup>
        </DatePicker>
      );
    };

    const { rerender } = render(field(true));
    const toggle = screen.getByRole('button', { name: 'Period' });

    expect(toggle).toHaveAttribute('aria-controls', 'period-dialog');
    await user.click(screen.getByRole('button', { name: '2024-02-12' }));
    await user.keyboard('{Escape}');
    expect(onOpen.mock.calls).toEqual([[false]]);
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeVisible();
    expect(screen.getByRole('button', { name: '2024-02-12' })).toHaveFocus();
    rerender(field(false));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(toggle).toHaveFocus();
    await user.click(toggle);
    expect(onOpen).toHaveBeenLastCalledWith(true);
    rerender(field(true));
    await user.click(screen.getByRole('button', { name: '2024-02-15' }));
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
          <DatePicker.Calendar />
        </DatePicker.Popup>
      </DatePicker>
    );
    render(<button type="button">Next</button>);
    expect(screen.getByRole('button', { name: '2024-02-29' })).toHaveFocus();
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
        <DatePicker.Calendar />
      </DatePicker>
    );
    const grid = within(screen.getByRole('grid'));

    await user.click(grid.getByRole('button', { name: '2024-02-20' }));
    expect(onChange).not.toHaveBeenCalled();
    await user.click(grid.getByRole('button', { name: '2024-02-15' }));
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
          <DatePicker.Calendar />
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
    expect(screen.getByRole('button', { name: '2024-02-29' })).toHaveFocus();
    await user.keyboard('{ArrowLeft}{Enter}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(trigger).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: '2024-02-28' })).toHaveFocus();
  });

  it('moves keyboard focus across months, clamps leap days and selects with Enter', async () => {
    const user = userEvent.setup();

    render(
      <DatePicker theme={DatePickerPrimaryTheme} defaultValue="2024-01-31">
        <DatePicker.Input aria-label="Day" />
        <DatePicker.Calendar />
      </DatePicker>
    );
    screen.getByRole('button', { name: '2024-01-31' }).focus();
    await user.keyboard('{PageDown}');
    expect(screen.getByRole('button', { name: '2024-02-29' })).toHaveFocus();
    await user.keyboard('{ArrowRight}{Enter}');
    expect(
      screen.getByRole('button', { name: 'Day' })
    ).toHaveAccessibleDescription('01.03.2024');
    expect(screen.getAllByRole('gridcell')).toHaveLength(42);
  });

  it('cancels the repeated Enter that follows opening the popup or selecting a day', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();

    render(
      <DatePicker
        theme={DatePickerPrimaryTheme}
        defaultValue="2026-10-15"
        onChange={onChange}
      >
        <DatePicker.Trigger>Open</DatePicker.Trigger>
        <DatePicker.Popup>
          <DatePicker.Calendar />
        </DatePicker.Popup>
      </DatePicker>
    );
    const trigger = screen.getByRole('button', { name: 'Open' });

    trigger.focus();
    await user.keyboard('{Enter}');
    const day = screen.getByRole('button', { name: '2026-10-15' });

    expect(day).toHaveFocus();
    expect(fireEvent.keyDown(day, { key: 'Enter', repeat: true })).toBe(false);
    expect(fireEvent.keyDown(day, { key: 'Enter' })).toBe(true);
    await user.keyboard('{ArrowRight}{Enter}');
    expect(onChange.mock.calls).toEqual([['2026-10-16']]);
    expect(trigger).toHaveFocus();
    expect(fireEvent.keyDown(trigger, { key: 'Enter', repeat: true })).toBe(
      false
    );
    expect(fireEvent.keyDown(trigger, { key: 'Enter' })).toBe(true);
  });

  it('moves focus to the active day when the focused month arrow becomes unavailable', async () => {
    const user = userEvent.setup();

    render(
      <DatePicker
        theme={DatePickerPrimaryTheme}
        defaultValue="2026-10-15"
        minDate="2026-09-10"
        maxDate="2026-11-20"
      >
        <DatePicker.Calendar />
      </DatePicker>
    );
    const next = screen.getByRole('button', { name: 'Next month' });

    next.focus();
    await user.keyboard('{Enter}');
    expect(next).toBeDisabled();
    expect(screen.getByRole('button', { name: '2026-11-01' })).toHaveFocus();

    const previous = screen.getByRole('button', { name: 'Previous month' });

    previous.focus();
    await user.keyboard('{Enter}');
    expect(previous).toBeEnabled();
    expect(previous).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(previous).toBeDisabled();
    expect(screen.getByRole('button', { name: '2026-09-10' })).toHaveFocus();
  });

  it('moves Tab out of the popup to the control after the trigger and Shift+Tab to the trigger', async () => {
    const user = userEvent.setup();
    const field = (
      <>
        <button type="button">Before</button>
        <DatePicker theme={DatePickerPrimaryTheme} defaultValue="2026-10-15">
          <DatePicker.Trigger>Date</DatePicker.Trigger>
          <DatePicker.Popup>
            <DatePicker.Calendar />
          </DatePicker.Popup>
        </DatePicker>
        <button type="button">After</button>
        <button type="button">Page end</button>
      </>
    );

    render(field);
    const trigger = screen.getByRole('button', { name: 'Date' });

    await user.click(trigger);
    expect(screen.getByRole('button', { name: '2026-10-15' })).toHaveFocus();
    await user.tab();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();

    await user.click(trigger);
    await user.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'Next month' })).toHaveFocus();
    await user.tab({ shift: true });
    await user.tab({ shift: true });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it('leaves focus in another control when a refused selection close is followed by a programmatic close', async () => {
    const user = userEvent.setup();
    const field = (open: boolean) => (
      <>
        <DatePicker
          theme={DatePickerPrimaryTheme}
          isOpen={open}
          defaultValue="2026-10-15"
        >
          <DatePicker.Trigger>Date</DatePicker.Trigger>
          <DatePicker.Popup>
            <DatePicker.Calendar />
          </DatePicker.Popup>
        </DatePicker>
        <input aria-label="Note" />
      </>
    );
    const { rerender } = render(field(true));

    await user.click(screen.getByRole('button', { name: '2026-10-16' }));
    expect(screen.getByRole('dialog')).toBeVisible();
    screen.getByRole('textbox', { name: 'Note' }).focus();
    rerender(field(false));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('textbox', { name: 'Note' })).toHaveFocus();
  });

  it('describes the field with the date only when the name is set by aria-label', () => {
    render(
      <DatePicker theme={DatePickerPrimaryTheme} defaultValue="2026-10-06">
        <DatePicker.Trigger asChild>
          <DatePicker.Input />
        </DatePicker.Trigger>
        <DatePicker.Trigger asChild>
          <DatePicker.Input aria-label="Due date" />
        </DatePicker.Trigger>
      </DatePicker>
    );
    const unnamed = screen.getByRole('button', { name: '06.10.2026' });

    expect(unnamed).not.toHaveAttribute('aria-describedby');
    expect(
      screen.getByRole('button', { name: 'Due date' })
    ).toHaveAccessibleDescription('06.10.2026');
  });

  it('leaves the grid cells after the last supported date empty', () => {
    render(
      <DatePicker theme={DatePickerPrimaryTheme} defaultValue="9999-12-30">
        <DatePicker.Calendar />
      </DatePicker>
    );
    const days = Array.from(
      document.querySelectorAll<HTMLButtonElement>('button[data-day]'),
      (button) => button.dataset.day ?? ''
    );

    expect(days.at(-1)).toBe('9999-12-31');
    expect(days.every((day) => /^\d{4}-\d{2}-\d{2}$/.test(day))).toBe(true);
    expect(screen.getAllByRole('gridcell')).toHaveLength(42);
  });
});
