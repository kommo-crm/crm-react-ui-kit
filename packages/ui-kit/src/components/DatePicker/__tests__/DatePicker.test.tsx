import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';

import { DatePicker, DatePickerPrimaryTheme } from '..';

import { ENGLISH_LABELS } from './DatePicker.labels';

const wrapper = ({ children }: React.PropsWithChildren) => (
  <DatePicker
    theme={DatePickerPrimaryTheme}
    labels={ENGLISH_LABELS}
    defaultValue="2024-02-29"
  >
    {children}
  </DatePicker>
);

describe('DatePicker', () => {
  itFollowsComponentContract({
    component: DatePicker,
    displayName: 'DatePicker',
    props: {
      theme: DatePickerPrimaryTheme,
      labels: ENGLISH_LABELS,
      children: null,
    },
  });
  itFollowsComponentContract({
    component: DatePicker.Button,
    displayName: 'DatePicker.Button',
    props: { children: 'Date' },
    wrapper,
  });
  itFollowsComponentContract({
    component: DatePicker.Icon,
    displayName: 'DatePicker.Icon',
    props: {},
    wrapper,
  });
  itFollowsComponentContract({
    component: DatePicker.Value,
    displayName: 'DatePicker.Value',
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
    const onOpenChange = jest.fn();
    const onChange = jest.fn();

    const field = (open: boolean) => {
      return (
        <DatePicker
          theme={DatePickerPrimaryTheme}
          labels={ENGLISH_LABELS}
          mode="range"
          isOpen={open}
          defaultValue={{ start: '2024-02-01', end: '2024-02-02' }}
          onOpenChange={onOpenChange}
          onChange={onChange}
        >
          <DatePicker.Trigger asChild>
            <DatePicker.Button aria-label="Period">
              <DatePicker.Value />
            </DatePicker.Button>
          </DatePicker.Trigger>
          <DatePicker.Content id="period-dialog">
            <DatePicker.Calendar />
          </DatePicker.Content>
        </DatePicker>
      );
    };

    const { rerender } = render(field(true));
    const toggle = screen.getByRole('button', { name: 'Period' });

    expect(toggle).toHaveAttribute('aria-controls', 'period-dialog');
    await user.click(screen.getByRole('button', { name: '2024-02-12' }));
    await user.keyboard('{Escape}');
    expect(onOpenChange.mock.calls).toEqual([[false]]);
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeVisible();
    expect(screen.getByRole('button', { name: '2024-02-12' })).toHaveFocus();
    rerender(field(false));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(toggle).toHaveFocus();
    await user.click(toggle);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    rerender(field(true));
    await user.click(screen.getByRole('button', { name: '2024-02-15' }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('closes on Tab from the last day and hands focus to the trigger for the browser to move on', async () => {
    const user = userEvent.setup();

    render(
      <DatePicker
        theme={DatePickerPrimaryTheme}
        labels={ENGLISH_LABELS}
        isDefaultOpen
        defaultValue="2024-02-29"
      >
        <DatePicker.Trigger>Open</DatePicker.Trigger>
        <DatePicker.Content>
          <DatePicker.Calendar />
        </DatePicker.Content>
      </DatePicker>
    );
    const day = screen.getByRole('button', { name: '2024-02-29' });

    expect(day).toHaveFocus();
    await user.keyboard('{Shift>}{Tab}{/Shift}');
    expect(screen.getByRole('button', { name: 'Next month' })).toHaveFocus();
    expect(screen.getByRole('dialog')).toBeVisible();
    day.focus();
    expect(fireEvent.keyDown(day, { key: 'Tab' })).toBe(true);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('button', { name: 'Open' })).toHaveFocus();
  });

  it('keeps the keyboard in the popup after a click on the caption', async () => {
    const user = userEvent.setup();

    render(
      <DatePicker
        theme={DatePickerPrimaryTheme}
        labels={ENGLISH_LABELS}
        defaultValue="2024-02-12"
      >
        <DatePicker.Trigger>Open</DatePicker.Trigger>
        <DatePicker.Content>
          <DatePicker.Calendar />
        </DatePicker.Content>
      </DatePicker>
    );
    const toggle = screen.getByRole('button', { name: 'Open' });

    await user.click(toggle);
    await user.click(screen.getByText('February 2024'));
    await user.tab();
    expect(
      screen.getByRole('button', { name: 'Previous month' })
    ).toHaveFocus();
    await user.click(screen.getByText('February 2024'));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(toggle).toHaveFocus();
  });

  it('closes on a second click on the trigger and on a click outside', async () => {
    const user = userEvent.setup();

    render(
      <>
        <DatePicker theme={DatePickerPrimaryTheme} labels={ENGLISH_LABELS}>
          <DatePicker.Trigger>Open</DatePicker.Trigger>
          <DatePicker.Content>
            <DatePicker.Calendar />
          </DatePicker.Content>
        </DatePicker>
        <button>Outside</button>
      </>
    );
    const toggle = screen.getByRole('button', { name: 'Open' });
    const outside = screen.getByRole('button', { name: 'Outside' });

    await user.click(toggle);
    expect(screen.getByRole('dialog')).toBeVisible();
    await user.click(toggle);
    expect(screen.queryByRole('dialog')).toBeNull();
    await user.click(toggle);
    await user.click(outside);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(outside).toHaveFocus();
  });

  it('dismisses only the nested picker on Escape', async () => {
    const user = userEvent.setup();

    render(
      <DatePicker
        theme={DatePickerPrimaryTheme}
        labels={ENGLISH_LABELS}
        isDefaultOpen
      >
        <DatePicker.Trigger>Outer</DatePicker.Trigger>
        <DatePicker.Content aria-label="Outer calendar">
          <DatePicker theme={DatePickerPrimaryTheme} labels={ENGLISH_LABELS}>
            <DatePicker.Trigger>Inner</DatePicker.Trigger>
            <DatePicker.Content aria-label="Inner calendar">
              <DatePicker.Calendar />
            </DatePicker.Content>
          </DatePicker>
        </DatePicker.Content>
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
        labels={ENGLISH_LABELS}
        value={{ start: '2024-02-01', end: '2024-02-02' }}
        onChange={onChange}
      >
        <DatePicker.Button aria-label="Period">
          <DatePicker.Value />
        </DatePicker.Button>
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
      format: React.ComponentProps<typeof DatePicker.Value>['format']
    ) => (
      <DatePicker
        theme={DatePickerPrimaryTheme}
        labels={ENGLISH_LABELS}
        value={date}
        onChange={onChange}
      >
        <DatePicker.Button aria-label="Travel date" aria-describedby="tip">
          <DatePicker.Value format={format} />
        </DatePicker.Button>
        <span id="tip">Check out</span>
      </DatePicker>
    );
    const { rerender } = render(field('2024-02-31', 'DD.MM.YYYY'));
    const input = screen.getByRole('button', { name: 'Travel date' });

    expect(input).toHaveTextContent('');
    expect(input).toHaveAccessibleDescription('Check out');

    for (const [format, expected] of [
      ['DD.MM.YYYY', '29.02.2024'],
      ['DD/MM/YYYY', '29/02/2024'],
      ['MM/DD/YYYY', '02/29/2024'],
      ['YYYY/MM/DD', '2024/02/29'],
      ['YYYY-MM-DD', '2024-02-29'],
    ] as const) {
      rerender(field('2024-02-29', format));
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
      <DatePicker
        theme={DatePickerPrimaryTheme}
        labels={ENGLISH_LABELS}
        defaultValue="2024-02-29"
      >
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
        <DatePicker.Content>
          <DatePicker.Calendar />
        </DatePicker.Content>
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
      <DatePicker
        theme={DatePickerPrimaryTheme}
        labels={ENGLISH_LABELS}
        defaultValue="2024-01-31"
      >
        <DatePicker.Button aria-label="Day">
          <DatePicker.Value />
        </DatePicker.Button>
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
        labels={ENGLISH_LABELS}
        defaultValue="2026-10-15"
        onChange={onChange}
      >
        <DatePicker.Trigger>Open</DatePicker.Trigger>
        <DatePicker.Content>
          <DatePicker.Calendar />
        </DatePicker.Content>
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
        labels={ENGLISH_LABELS}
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

  it('stops Shift+Tab from the first control at the trigger', async () => {
    const user = userEvent.setup();

    render(
      <>
        <button type="button">Before</button>
        <DatePicker
          theme={DatePickerPrimaryTheme}
          labels={ENGLISH_LABELS}
          defaultValue="2026-10-15"
        >
          <DatePicker.Trigger>Date</DatePicker.Trigger>
          <DatePicker.Content>
            <DatePicker.Calendar />
          </DatePicker.Content>
        </DatePicker>
        <button type="button">After</button>
      </>
    );
    const trigger = screen.getByRole('button', { name: 'Date' });

    await user.click(trigger);
    await user.tab({ shift: true });
    await user.tab({ shift: true });
    expect(
      screen.getByRole('button', { name: 'Previous month' })
    ).toHaveFocus();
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
          labels={ENGLISH_LABELS}
          isOpen={open}
          defaultValue="2026-10-15"
        >
          <DatePicker.Trigger>Date</DatePicker.Trigger>
          <DatePicker.Content>
            <DatePicker.Calendar />
          </DatePicker.Content>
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
      <DatePicker
        theme={DatePickerPrimaryTheme}
        labels={ENGLISH_LABELS}
        defaultValue="2026-10-06"
      >
        <DatePicker.Trigger asChild>
          <DatePicker.Button>
            <DatePicker.Value />
          </DatePicker.Button>
        </DatePicker.Trigger>
        <DatePicker.Trigger asChild>
          <DatePicker.Button aria-label="Due date">
            <DatePicker.Value />
          </DatePicker.Button>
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
      <DatePicker
        theme={DatePickerPrimaryTheme}
        labels={ENGLISH_LABELS}
        defaultValue="9999-12-30"
      >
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

  it('leaves a calendar without available days by Tab and Shift+Tab', async () => {
    const user = userEvent.setup();

    render(
      <DatePicker
        theme={DatePickerPrimaryTheme}
        labels={ENGLISH_LABELS}
        defaultValue="2026-10-15"
        minDate="2026-10-20"
        maxDate="2026-10-10"
      >
        <DatePicker.Trigger>Date</DatePicker.Trigger>
        <DatePicker.Content>
          <DatePicker.Calendar />
        </DatePicker.Content>
      </DatePicker>
    );
    const trigger = screen.getByRole('button', { name: 'Date' });

    await user.click(trigger);
    const grid = screen.getByRole('grid');

    expect(grid).toHaveFocus();
    expect(fireEvent.keyDown(grid, { key: 'Tab' })).toBe(true);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(trigger).toHaveFocus();

    await user.click(trigger);
    await user.tab({ shift: true });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it('describes a field named by a label element with the selected date', () => {
    render(
      <>
        <label htmlFor="travel">Travel date</label>
        <DatePicker
          theme={DatePickerPrimaryTheme}
          labels={ENGLISH_LABELS}
          defaultValue="2026-10-06"
        >
          <DatePicker.Trigger asChild>
            <DatePicker.Button id="travel">
              <DatePicker.Value />
            </DatePicker.Button>
          </DatePicker.Trigger>
        </DatePicker>
      </>
    );

    expect(
      screen.getByRole('button', { name: 'Travel date' })
    ).toHaveAccessibleDescription('06.10.2026');
  });

  it('shows the date in a custom trigger and replaces the default icon and text', () => {
    const picker = (text?: string) => (
      <DatePicker
        theme={DatePickerPrimaryTheme}
        labels={ENGLISH_LABELS}
        defaultValue="2026-10-06"
      >
        <DatePicker.Trigger>
          <DatePicker.Icon>
            <svg data-testid="custom-icon" />
          </DatePicker.Icon>
          Due <DatePicker.Value format="MM/DD/YYYY">{text}</DatePicker.Value>
        </DatePicker.Trigger>
      </DatePicker>
    );
    const { rerender } = render(picker());

    expect(
      screen.getByRole('button', { name: 'Due 10/06/2026' })
    ).toBeVisible();
    expect(screen.getByRole('button').querySelectorAll('svg')).toHaveLength(1);
    expect(screen.getByTestId('custom-icon')).toBeInTheDocument();
    rerender(picker('Oct 6'));
    expect(screen.getByRole('button', { name: 'Due Oct 6' })).toBeVisible();
  });
});
