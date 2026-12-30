import React from 'react';
import { createPortal, flushSync } from 'react-dom';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { itFollowsComponentContract } from '@ui-kit/tests/unit/itFollowsComponentContract';

import {
  DatePicker,
  DatePickerButtonTheme,
  DatePickerCalendarTheme,
  DatePickerContentTheme,
  DatePickerIconTheme,
} from '..';

import { englishLabels } from '../__stories__/DatePicker.labels';

const wrapper = ({ children }: React.PropsWithChildren) => (
  <DatePicker defaultValue="2024-02-29">{children}</DatePicker>
);

const openWrapper = ({ children }: React.PropsWithChildren) => (
  <DatePicker isDefaultOpen>
    <DatePicker.Trigger>Open</DatePicker.Trigger>
    {children}
  </DatePicker>
);

describe('DatePicker', () => {
  itFollowsComponentContract({
    component: DatePicker,
    displayName: 'DatePicker',
    props: {
      children: null,
    },
  });
  itFollowsComponentContract({
    component: DatePicker.Button,
    displayName: 'DatePicker.Button',
    props: { theme: DatePickerButtonTheme, children: 'Date' },
    wrapper,
  });
  itFollowsComponentContract({
    component: DatePicker.Icon,
    displayName: 'DatePicker.Icon',
    props: { theme: DatePickerIconTheme },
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
    props: { theme: DatePickerCalendarTheme, labels: englishLabels },
    wrapper,
  });

  itFollowsComponentContract({
    component: DatePicker.Content,
    displayName: 'DatePicker.Content',
    props: { theme: DatePickerContentTheme, children: null },
    wrapper: openWrapper,
  });

  it('names the dialog with the text of the application', () => {
    render(
      <DatePicker.Content
        theme={DatePickerContentTheme}
        aria-label="Reporting period"
      >
        {null}
      </DatePicker.Content>,
      { wrapper: openWrapper }
    );

    expect(screen.getByRole('dialog')).toHaveAccessibleName('Reporting period');
  });

  it('should pass ref, className and rest props to DatePicker.Trigger', () => {
    const ref = React.createRef<HTMLButtonElement>();

    render(
      <DatePicker.Trigger ref={ref} className="custom" data-custom="">
        Open
      </DatePicker.Trigger>,
      { wrapper }
    );
    const trigger = screen.getByRole('button', { name: 'Open' });

    expect(DatePicker.Trigger.displayName).toBe('DatePicker.Trigger');
    expect(ref.current).toBe(trigger);
    expect(trigger).toHaveClass('custom');
    expect(trigger).toHaveAttribute('data-custom');
  });

  it('opens on Alt+Arrow Down unless the consumer cancels the key and moves focus into an open popup', async () => {
    const user = userEvent.setup();
    const handleKeyDown = jest.fn();

    render(
      <DatePicker>
        <DatePicker.Trigger onKeyDown={handleKeyDown}>Open</DatePicker.Trigger>
        <DatePicker.Content aria-label="Dates" theme={DatePickerContentTheme}>
          <DatePicker.Calendar
            theme={DatePickerCalendarTheme}
            labels={englishLabels}
          />
        </DatePicker.Content>
      </DatePicker>
    );
    handleKeyDown.mockImplementation((event: React.KeyboardEvent) =>
      event.preventDefault()
    );
    screen.getByRole('button', { name: 'Open' }).focus();
    await user.keyboard('{Alt>}{ArrowDown}{/Alt}');
    expect(screen.queryByRole('dialog')).toBeNull();
    handleKeyDown.mockReset();
    await user.keyboard('{ArrowDown}');
    expect(screen.queryByRole('dialog')).toBeNull();
    await user.keyboard('{Alt>}{ArrowDown}{/Alt}');
    expect(handleKeyDown).toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toContainElement(
      document.activeElement as HTMLElement
    );
    act(() => screen.getByRole('button', { name: 'Open' }).focus());
    await user.keyboard('{Alt>}{ArrowDown}{/Alt}');
    expect(screen.getByRole('dialog')).toContainElement(
      document.activeElement as HTMLElement
    );
  });

  it('runs onClick of the consumer first and lets it cancel the opening', async () => {
    const user = userEvent.setup();
    const handleClick = jest.fn((event: React.MouseEvent) =>
      event.preventDefault()
    );

    render(
      <DatePicker>
        <DatePicker.Trigger onClick={handleClick}>Open</DatePicker.Trigger>
        <DatePicker.Content aria-label="Dates" theme={DatePickerContentTheme}>
          <DatePicker.Calendar
            theme={DatePickerCalendarTheme}
            labels={englishLabels}
          />
        </DatePicker.Content>
      </DatePicker>
    );
    await user.click(screen.getByRole('button', { name: 'Open' }));
    expect(handleClick).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).toBeNull();
    handleClick.mockImplementation(() => undefined);
    await user.click(screen.getByRole('button', { name: 'Open' }));
    expect(screen.getByRole('dialog')).toBeVisible();
  });

  it('opens nothing without DatePicker.Content', async () => {
    const user = userEvent.setup();
    const onOpenChange = jest.fn();
    const field = (content: React.ReactNode) => (
      <DatePicker onOpenChange={onOpenChange}>
        <DatePicker.Trigger>Open</DatePicker.Trigger>
        {content}
      </DatePicker>
    );
    const { rerender } = render(field(null));
    const trigger = screen.getByRole('button', { name: 'Open' });

    await user.click(trigger);
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    rerender(
      field(
        <DatePicker.Content aria-label="Dates" theme={DatePickerContentTheme}>
          {null}
        </DatePicker.Content>
      )
    );
    await user.click(trigger);
    expect(onOpenChange.mock.calls).toEqual([[true]]);
  });

  it('opens only while the trigger is enabled', async () => {
    const user = userEvent.setup();
    const onOpenChange = jest.fn();
    const field = (isDisabled: boolean) => (
      <DatePicker onOpenChange={onOpenChange}>
        <DatePicker.Trigger disabled={isDisabled}>Open</DatePicker.Trigger>
        <DatePicker.Content aria-label="Dates" theme={DatePickerContentTheme}>
          <DatePicker.Calendar
            theme={DatePickerCalendarTheme}
            labels={englishLabels}
          />
        </DatePicker.Content>
      </DatePicker>
    );
    const { rerender } = render(field(true));

    await user.click(screen.getByRole('button', { name: 'Open' }));
    expect(onOpenChange).not.toHaveBeenCalled();
    rerender(field(false));
    await user.click(screen.getByRole('button', { name: 'Open' }));
    expect(onOpenChange.mock.calls).toEqual([[true]]);
  });

  it('keeps the popup and the started range when the format changes', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    const field = (format: 'DD.MM.YYYY' | 'MM/DD/YYYY') => (
      <DatePicker
        mode="range"
        defaultValue={{ start: '2026-10-06', end: '2026-10-10' }}
        onChange={onChange}
      >
        <DatePicker.Trigger>
          <DatePicker.Value format={format} />
        </DatePicker.Trigger>
        <DatePicker.Content aria-label="Dates" theme={DatePickerContentTheme}>
          <DatePicker.Calendar
            theme={DatePickerCalendarTheme}
            labels={englishLabels}
          />
        </DatePicker.Content>
      </DatePicker>
    );
    const { rerender } = render(field('DD.MM.YYYY'));

    await user.click(
      screen.getByRole('button', { name: '06.10.2026 - 10.10.2026' })
    );
    await user.click(screen.getByRole('button', { name: '2026-10-12' }));
    rerender(field('MM/DD/YYYY'));
    expect(
      screen.getByRole('button', { name: '10/06/2026 - 10/10/2026' })
    ).toBeVisible();
    expect(onChange).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: '2026-10-15' }));
    expect(onChange.mock.calls).toEqual([
      [{ start: '2026-10-12', end: '2026-10-15' }],
    ]);
  });

  it('selects a range across the New Year', async () => {
    const user = userEvent.setup();

    render(
      <DatePicker
        mode="range"
        defaultValue={{ start: '2026-12-30', end: '2026-12-30' }}
      >
        <DatePicker.Button theme={DatePickerButtonTheme}>
          <DatePicker.Value />
        </DatePicker.Button>
        <DatePicker.Calendar
          theme={DatePickerCalendarTheme}
          labels={englishLabels}
        />
      </DatePicker>
    );
    await user.click(screen.getByRole('button', { name: '2026-12-30' }));
    await user.click(screen.getByRole('button', { name: 'Next month' }));
    await user.click(screen.getByRole('button', { name: '2027-01-02' }));
    expect(
      screen.getByRole('button', { name: '30.12.2026 - 02.01.2027' })
    ).toBeVisible();
    expect(
      screen.getByRole('button', { name: '2027-01-01' }).parentElement
    ).toHaveAttribute('aria-selected', 'true');
    expect(
      screen.getByRole('button', { name: '2026-12-31' }).parentElement
    ).toHaveAttribute('aria-selected', 'false');
  });

  it('hides the icon from screen readers', () => {
    render(<DatePicker.Icon theme={DatePickerIconTheme} data-testid="icon" />, {
      wrapper,
    });
    expect(screen.getByTestId('icon')).toHaveAttribute('aria-hidden', 'true');
  });

  it('keeps two pickers with the same date apart', async () => {
    const user = userEvent.setup();
    const field = (name: string) => (
      <DatePicker defaultValue="2026-10-06">
        <DatePicker.Trigger asChild>
          <DatePicker.Button theme={DatePickerButtonTheme} aria-label={name}>
            <DatePicker.Value />
          </DatePicker.Button>
        </DatePicker.Trigger>
        <DatePicker.Content
          theme={DatePickerContentTheme}
          aria-label={`${name} calendar`}
        >
          <DatePicker.Calendar
            theme={DatePickerCalendarTheme}
            labels={englishLabels}
          />
        </DatePicker.Content>
      </DatePicker>
    );

    render(field('First'));
    render(field('Second'));
    const first = screen.getByRole('button', { name: 'First' });
    const second = screen.getByRole('button', { name: 'Second' });

    expect(first).toHaveAttribute('aria-haspopup', 'dialog');
    expect(first).toHaveAttribute('aria-expanded', 'false');
    expect(first).not.toHaveAttribute('aria-controls');
    await user.click(first);
    expect(first).toHaveAttribute('aria-expanded', 'true');
    expect(first).toHaveAttribute(
      'aria-controls',
      screen.getByRole('dialog', { name: 'First calendar' }).id
    );
    expect(second).toHaveAttribute('aria-expanded', 'false');
    await user.click(screen.getByRole('button', { name: '2026-10-12' }));
    expect(first).toHaveAccessibleDescription('12.10.2026');
    expect(second).toHaveAccessibleDescription('06.10.2026');
  });

  it('puts the theme of each part on its own element and updates it in an open popup', () => {
    const field = (
      button: string,
      icon: string,
      content: string,
      calendar: string
    ) => (
      <DatePicker isDefaultOpen>
        <DatePicker.Trigger asChild>
          <DatePicker.Button
            theme={{
              ...DatePickerButtonTheme,
              '--crm-ui-kit-date-picker-button-width': button,
            }}
            aria-label="Date"
          >
            <DatePicker.Icon
              theme={{
                ...DatePickerIconTheme,
                '--crm-ui-kit-date-picker-icon-size': icon,
              }}
              data-testid="icon"
            />
          </DatePicker.Button>
        </DatePicker.Trigger>
        <DatePicker.Content
          aria-label="Dates"
          theme={{
            ...DatePickerContentTheme,
            '--crm-ui-kit-date-picker-content-z-index': content,
          }}
        >
          <DatePicker.Calendar
            theme={{
              ...DatePickerCalendarTheme,
              '--crm-ui-kit-date-picker-calendar-width': calendar,
            }}
            labels={englishLabels}
          />
        </DatePicker.Content>
      </DatePicker>
    );
    const values = () =>
      (
        [
          [screen.getByRole('button', { name: 'Date' }), 'button-width'],
          [screen.getByTestId('icon'), 'icon-size'],
          [screen.getByRole('dialog'), 'content-z-index'],
          [screen.getByRole('group'), 'calendar-width'],
        ] as const
      ).map(([element, name]) =>
        getComputedStyle(element).getPropertyValue(
          `--crm-ui-kit-date-picker-${name}`
        )
      );
    const { rerender } = render(field('200px', '10px', '1100', '240px'));

    expect(values()).toEqual(['200px', '10px', '1100', '240px']);
    rerender(field('300px', '12px', '1200', '340px'));
    expect(values()).toEqual(['300px', '12px', '1200', '340px']);
  });

  it('moves Tab from the grid to the active day after a click on an unavailable day', async () => {
    const user = userEvent.setup();

    render(
      <DatePicker defaultValue="2026-10-15">
        <DatePicker.Trigger>Open</DatePicker.Trigger>
        <DatePicker.Content aria-label="Dates" theme={DatePickerContentTheme}>
          <DatePicker.Calendar
            theme={DatePickerCalendarTheme}
            labels={englishLabels}
          />
        </DatePicker.Content>
      </DatePicker>
    );
    await user.click(screen.getByRole('button', { name: 'Open' }));
    await user.click(screen.getByRole('button', { name: '2026-09-28' }));
    expect(screen.getByRole('grid')).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: '2026-10-15' })).toHaveFocus();
  });

  it('leaves Tab to a control of the popup that uses it', async () => {
    const user = userEvent.setup();
    const handleKeyDown = jest.fn();
    const field = (isTabUsed: boolean) => (
      <DatePicker isDefaultOpen>
        <DatePicker.Trigger>Open</DatePicker.Trigger>
        <DatePicker.Content
          aria-label="Dates"
          theme={DatePickerContentTheme}
          onKeyDown={handleKeyDown}
        >
          <DatePicker.Calendar
            theme={DatePickerCalendarTheme}
            labels={englishLabels}
          />
          <textarea
            aria-label="Note"
            onKeyDown={(event) => {
              if (isTabUsed) {
                event.preventDefault();
              }
            }}
          />
        </DatePicker.Content>
      </DatePicker>
    );
    const { rerender } = render(field(true));

    await user.click(screen.getByRole('textbox', { name: 'Note' }));
    await user.tab();
    expect(screen.getByRole('textbox', { name: 'Note' })).toHaveFocus();
    expect(handleKeyDown).toHaveBeenCalledTimes(1);
    rerender(field(false));
    handleKeyDown.mockImplementationOnce((event: React.KeyboardEvent) =>
      event.preventDefault()
    );
    await user.tab();
    expect(screen.getByRole('textbox', { name: 'Note' })).toHaveFocus();
    await user.tab();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('closes on Tab from the trigger when the owner renders on the key', async () => {
    const user = userEvent.setup();

    const Form = () => {
      const [keys, setKeys] = React.useState(0);

      return (
        <div onKeyDown={() => setKeys(keys + 1)} role="presentation">
          <DatePicker onOpenChange={() => undefined} isDefaultOpen>
            <DatePicker.Trigger>Open</DatePicker.Trigger>
            <DatePicker.Content
              aria-label="Dates"
              theme={DatePickerContentTheme}
            >
              <DatePicker.Calendar
                theme={DatePickerCalendarTheme}
                labels={englishLabels}
              />
            </DatePicker.Content>
          </DatePicker>
          <button type="button">After</button>
        </div>
      );
    };

    render(<Form />);
    act(() => screen.getByRole('button', { name: 'Open' }).focus());
    expect(screen.getByRole('dialog')).toBeVisible();
    await user.tab();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('allows a controlled popup to stay open and cancels the pending range on dismissal', async () => {
    const user = userEvent.setup();
    const onOpenChange = jest.fn();
    const onChange = jest.fn();

    const field = (open: boolean) => {
      return (
        <DatePicker
          mode="range"
          isOpen={open}
          defaultValue={{ start: '2024-02-01', end: '2024-02-02' }}
          onOpenChange={onOpenChange}
          onChange={onChange}
        >
          <DatePicker.Trigger asChild>
            <DatePicker.Button
              theme={DatePickerButtonTheme}
              aria-label="Period"
            >
              <DatePicker.Value />
            </DatePicker.Button>
          </DatePicker.Trigger>
          <DatePicker.Content
            aria-label="Dates"
            theme={DatePickerContentTheme}
            id="period-dialog"
          >
            <DatePicker.Calendar
              theme={DatePickerCalendarTheme}
              labels={englishLabels}
            />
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
    await user.click(screen.getByRole('button', { name: '2024-02-20' }));
    expect(onChange.mock.calls).toEqual([
      [{ start: '2024-02-15', end: '2024-02-20' }],
    ]);
  });

  it('closes on Tab from the last day and hands focus to the trigger for the browser to move on', async () => {
    const user = userEvent.setup();

    render(
      <DatePicker isDefaultOpen defaultValue="2024-02-29">
        <DatePicker.Trigger>Open</DatePicker.Trigger>
        <DatePicker.Content aria-label="Dates" theme={DatePickerContentTheme}>
          <DatePicker.Calendar
            theme={DatePickerCalendarTheme}
            labels={englishLabels}
          />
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
      <DatePicker defaultValue="2024-02-12">
        <DatePicker.Trigger>Open</DatePicker.Trigger>
        <DatePicker.Content aria-label="Dates" theme={DatePickerContentTheme}>
          <DatePicker.Calendar
            theme={DatePickerCalendarTheme}
            labels={englishLabels}
          />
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
    await user.click(toggle);
    await user.click(screen.getByText('February 2024'));
    await user.tab({ shift: true });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(toggle).toHaveFocus();
  });

  it('closes on a second click on the trigger and on a click outside', async () => {
    const user = userEvent.setup();

    render(
      <>
        <DatePicker>
          <DatePicker.Trigger>Open</DatePicker.Trigger>
          <DatePicker.Content aria-label="Dates" theme={DatePickerContentTheme}>
            <DatePicker.Calendar
              theme={DatePickerCalendarTheme}
              labels={englishLabels}
            />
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
    await user.click(toggle);
    expect(screen.getByRole('dialog')).toBeVisible();
    await user.click(document.body);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.body).toHaveFocus();
  });

  it('dismisses only the nested picker on Escape', async () => {
    const user = userEvent.setup();

    render(
      <DatePicker isDefaultOpen>
        <DatePicker.Trigger>Outer</DatePicker.Trigger>
        <DatePicker.Content
          theme={DatePickerContentTheme}
          aria-label="Outer calendar"
        >
          <DatePicker>
            <DatePicker.Trigger>Inner</DatePicker.Trigger>
            <DatePicker.Content
              theme={DatePickerContentTheme}
              aria-label="Inner calendar"
            >
              <DatePicker.Calendar
                theme={DatePickerCalendarTheme}
                labels={englishLabels}
              />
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
        value={{ start: '2024-02-01', end: '2024-02-02' }}
        onChange={onChange}
      >
        <DatePicker.Button theme={DatePickerButtonTheme} aria-label="Period">
          <DatePicker.Value />
        </DatePicker.Button>
        <DatePicker.Calendar
          theme={DatePickerCalendarTheme}
          labels={englishLabels}
        />
      </DatePicker>
    );
    const grid = within(screen.getByRole('grid'));

    const selected = () =>
      grid
        .getAllByRole('gridcell', { selected: true })
        .map((cell) => cell.textContent);

    expect(selected()).toEqual(['1', '2']);
    await user.click(grid.getByRole('button', { name: '2024-02-20' }));
    expect(selected()).toEqual(['20']);
    expect(onChange).not.toHaveBeenCalled();
    await user.click(grid.getByRole('button', { name: '2024-02-15' }));
    expect(onChange.mock.calls).toEqual([
      [{ start: '2024-02-15', end: '2024-02-20' }],
    ]);
    expect(
      screen.getByRole('button', { name: 'Period' })
    ).toHaveAccessibleDescription('01.02.2024 - 02.02.2024');
    expect(selected()).toEqual(['1', '2']);
    await user.click(grid.getByRole('button', { name: '2024-02-12' }));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('formats valid dates, keeps the field empty for invalid values and ignores typing and pasting', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    const field = (
      date: string,
      format: React.ComponentProps<typeof DatePicker.Value>['format']
    ) => (
      <DatePicker value={date} onChange={onChange}>
        <DatePicker.Button
          theme={DatePickerButtonTheme}
          aria-label="Travel date"
          aria-describedby="tip"
        >
          <DatePicker.Value format={format} />
        </DatePicker.Button>
        <span id="tip">Check out</span>
        <DatePicker.Calendar
          theme={DatePickerCalendarTheme}
          labels={englishLabels}
        />
      </DatePicker>
    );
    const { rerender } = render(field('2024-02-31', 'DD.MM.YYYY'));
    const button = screen.getByRole('button', { name: 'Travel date' });

    expect(button).toHaveTextContent('');
    expect(button).toHaveAccessibleDescription(/^Check out\s*$/);

    for (const [format, expected] of [
      ['DD.MM.YYYY', '29.02.2024'],
      ['DD/MM/YYYY', '29/02/2024'],
      ['MM/DD/YYYY', '02/29/2024'],
      ['YYYY/MM/DD', '2024/02/29'],
      ['YYYY-MM-DD', '2024-02-29'],
    ] as const) {
      rerender(field('2024-02-29', format));
      expect(button).toHaveAccessibleDescription('Check out ' + expected);
    }

    button.focus();
    await user.keyboard('abc123');
    await user.paste('12.10.2026');
    expect(onChange).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: '2024-02-12' }));
    expect(onChange.mock.calls).toEqual([['2024-02-12']]);
  });

  it('composes the trigger with a custom button, honors cancellation and restores focus on selection', async () => {
    const user = userEvent.setup();
    const ref = React.createRef<HTMLButtonElement>();
    const field = (cancel: boolean) => (
      <DatePicker defaultValue="2024-02-29">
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
        <DatePicker.Content aria-label="Dates" theme={DatePickerContentTheme}>
          <DatePicker.Calendar
            theme={DatePickerCalendarTheme}
            labels={englishLabels}
          />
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
      <DatePicker defaultValue="2024-01-31">
        <DatePicker.Button theme={DatePickerButtonTheme} aria-label="Day">
          <DatePicker.Value />
        </DatePicker.Button>
        <DatePicker.Calendar
          theme={DatePickerCalendarTheme}
          labels={englishLabels}
        />
      </DatePicker>
    );
    screen.getByRole('button', { name: '2024-01-31' }).focus();
    await user.keyboard('{PageDown}');
    expect(screen.getByRole('button', { name: '2024-02-29' })).toHaveFocus();
    expect(
      screen.getByRole('grid').querySelectorAll('[tabindex="0"]')
    ).toHaveLength(1);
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
      <DatePicker defaultValue="2026-10-15" onChange={onChange}>
        <DatePicker.Trigger>Open</DatePicker.Trigger>
        <DatePicker.Content aria-label="Dates" theme={DatePickerContentTheme}>
          <DatePicker.Calendar
            theme={DatePickerCalendarTheme}
            labels={englishLabels}
          />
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
        defaultValue="2026-10-15"
        minDate="2026-09-10"
        maxDate="2026-11-20"
      >
        <DatePicker.Calendar
          theme={DatePickerCalendarTheme}
          labels={englishLabels}
        />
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
        <DatePicker defaultValue="2026-10-15">
          <DatePicker.Trigger>Date</DatePicker.Trigger>
          <DatePicker.Content aria-label="Dates" theme={DatePickerContentTheme}>
            <DatePicker.Calendar
              theme={DatePickerCalendarTheme}
              labels={englishLabels}
            />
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
        <DatePicker isOpen={open} defaultValue="2026-10-15">
          <DatePicker.Trigger>Date</DatePicker.Trigger>
          <DatePicker.Content aria-label="Dates" theme={DatePickerContentTheme}>
            <DatePicker.Calendar
              theme={DatePickerCalendarTheme}
              labels={englishLabels}
            />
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

  it.each([
    [
      'a control of the popup',
      (handleClose: () => void) => (
        <button type="button" onClick={handleClose}>
          Clear
        </button>
      ),
    ],
    [
      'a control in a portal that takes no focus on a press, as in Safari,',
      (handleClose: () => void) =>
        createPortal(
          <button
            type="button"
            onMouseDown={(event) => {
              event.preventDefault();
              (document.activeElement as HTMLElement).blur();
            }}
            onClick={handleClose}
          >
            Clear
          </button>,
          document.body
        ),
    ],
  ])(
    'returns focus to the trigger when %s closes it through isOpen',
    async (_, renderControl) => {
      const user = userEvent.setup();

      const Field = () => {
        const [isOpen, setIsOpen] = React.useState(false);

        return (
          <DatePicker isOpen={isOpen} onOpenChange={(next) => setIsOpen(next)}>
            <DatePicker.Trigger>Date</DatePicker.Trigger>
            <DatePicker.Content
              aria-label="Dates"
              theme={DatePickerContentTheme}
            >
              <DatePicker.Calendar
                theme={DatePickerCalendarTheme}
                labels={englishLabels}
              />
              {renderControl(() => setIsOpen(false))}
            </DatePicker.Content>
          </DatePicker>
        );
      };

      render(<Field />);
      await user.click(screen.getByRole('button', { name: 'Date' }));
      await user.click(screen.getByRole('button', { name: 'Clear' }));
      expect(screen.queryByRole('dialog')).toBeNull();
      expect(screen.getByRole('button', { name: 'Date' })).toHaveFocus();
    }
  );

  describe('with an input in a portal that closes the popup on Enter', () => {
    const NotePicker = ({ onKeyPress }: { onKeyPress?: () => void }) => {
      const [isOpen, setIsOpen] = React.useState(false);

      return (
        <>
          <DatePicker isOpen={isOpen} onOpenChange={(next) => setIsOpen(next)}>
            <DatePicker.Trigger onKeyPress={onKeyPress}>
              Date
            </DatePicker.Trigger>
            <DatePicker.Content
              aria-label="Dates"
              theme={DatePickerContentTheme}
            >
              <DatePicker.Calendar
                theme={DatePickerCalendarTheme}
                labels={englishLabels}
              />
              {createPortal(
                <input aria-label="Note" onKeyDown={() => setIsOpen(false)} />,
                document.body
              )}
            </DatePicker.Content>
          </DatePicker>
          <button type="button" onClick={() => setIsOpen(true)}>
            Edit
          </button>
        </>
      );
    };

    it('returns focus to the trigger and stays closed', async () => {
      const user = userEvent.setup();
      const onKeyPress = jest.fn();

      render(<NotePicker onKeyPress={onKeyPress} />);
      act(() => screen.getByRole('button', { name: 'Date' }).focus());
      await user.keyboard('{Enter}');
      expect(onKeyPress).toHaveBeenCalledTimes(1);
      act(() => screen.getByRole('textbox', { name: 'Note' }).focus());
      await user.keyboard('{Enter}');
      expect(screen.queryByRole('dialog')).toBeNull();
      expect(screen.getByRole('button', { name: 'Date' })).toHaveFocus();
    });

    it('stays closed when the trigger got a repeated Enter before', async () => {
      const user = userEvent.setup();

      render(<NotePicker />);
      fireEvent.keyDown(screen.getByRole('button', { name: 'Date' }), {
        key: 'Enter',
        repeat: true,
      });
      await user.click(screen.getByRole('button', { name: 'Edit' }));
      act(() => screen.getByRole('textbox', { name: 'Note' }).focus());
      await user.keyboard('{Enter}');
      expect(screen.queryByRole('dialog')).toBeNull();
    });
  });

  it('returns focus to the trigger after a key in the popup despite a drag out of it and a scroll of the page', async () => {
    const user = userEvent.setup();
    const field = (isOpen: boolean, isSaving: boolean) => (
      <DatePicker isOpen={isOpen}>
        <DatePicker.Trigger>Date</DatePicker.Trigger>
        <DatePicker.Content aria-label="Dates" theme={DatePickerContentTheme}>
          <DatePicker.Calendar
            theme={DatePickerCalendarTheme}
            labels={englishLabels}
          />
          {isSaving ? 'Saving' : <input aria-label="Note" />}
        </DatePicker.Content>
      </DatePicker>
    );
    const { rerender } = render(field(true, false));
    const note = screen.getByRole('textbox', { name: 'Note' });

    act(() => note.focus());
    /**
     * Selecting the text past the edge of the popup clicks the page.
     */
    await user.keyboard('{Enter}');
    fireEvent.pointerDown(note);
    fireEvent.click(document.body, { detail: 1 });
    rerender(field(true, true));
    expect(document.body).toHaveFocus();
    /**
     * A touch that scrolls the page presses it without a click.
     */
    fireEvent.pointerDown(document.body);
    rerender(field(false, true));
    expect(screen.getByRole('button', { name: 'Date' })).toHaveFocus();
  });

  it('returns focus to the trigger when a press outside leaves it in the popup', async () => {
    const user = userEvent.setup();

    render(
      <>
        <DatePicker>
          <DatePicker.Trigger>Date</DatePicker.Trigger>
          <DatePicker.Content aria-label="Dates" theme={DatePickerContentTheme}>
            <DatePicker.Calendar
              theme={DatePickerCalendarTheme}
              labels={englishLabels}
            />
          </DatePicker.Content>
        </DatePicker>
        <button type="button" onMouseDown={(event) => event.preventDefault()}>
          Bold
        </button>
      </>
    );
    await user.click(screen.getByRole('button', { name: 'Date' }));
    await user.click(screen.getByRole('button', { name: 'Bold' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('button', { name: 'Date' })).toHaveFocus();
  });

  it('runs onClickCapture of the consumer on DatePicker.Content', async () => {
    const user = userEvent.setup();
    const onClickCapture = jest.fn();

    render(
      <DatePicker.Content
        aria-label="Dates"
        theme={DatePickerContentTheme}
        onClickCapture={onClickCapture}
      >
        <button type="button">Clear</button>
      </DatePicker.Content>,
      { wrapper: openWrapper }
    );
    await user.click(screen.getByRole('button', { name: 'Clear' }));
    expect(onClickCapture).toHaveBeenCalledTimes(1);
  });

  it('leaves focus on the page when an element outside closes the popup through isOpen', async () => {
    const user = userEvent.setup();

    const Field = () => {
      const [isOpen, setIsOpen] = React.useState(false);
      const [isSaved, setIsSaved] = React.useState(false);

      /**
       * A browser applies the update between the click listeners of the root
       * and of the document. Under act it waits, so flushSync applies it.
       */
      const handleClick = () => flushSync(() => setIsOpen(false));

      return (
        <>
          <DatePicker isOpen={isOpen} onOpenChange={(next) => setIsOpen(next)}>
            <DatePicker.Trigger>Date</DatePicker.Trigger>
            <DatePicker.Content
              aria-label="Dates"
              theme={DatePickerContentTheme}
            >
              <DatePicker.Calendar
                theme={DatePickerCalendarTheme}
                labels={englishLabels}
              />
              {!isSaved && (
                <button type="button" onClick={() => setIsSaved(true)}>
                  Save
                </button>
              )}
            </DatePicker.Content>
          </DatePicker>
          {isOpen && (
            <button type="button" onClick={handleClick}>
              Cancel
            </button>
          )}
        </>
      );
    };

    render(<Field />);
    await user.click(screen.getByRole('button', { name: 'Date' }));
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByRole('dialog')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.body).toHaveFocus();
  });

  it('keeps focus in the popup and returns it to the new trigger when the value replaces the trigger', async () => {
    const user = userEvent.setup();

    const Field = () => {
      const [date, setDate] = React.useState<string | null>(null);

      return (
        <DatePicker value={date} onChange={(next) => setDate(next)}>
          <DatePicker.Trigger asChild>
            {date ? (
              <DatePicker.Button theme={DatePickerButtonTheme}>
                <DatePicker.Value />
              </DatePicker.Button>
            ) : (
              <button type="button">Add a date</button>
            )}
          </DatePicker.Trigger>
          <DatePicker.Content aria-label="Dates" theme={DatePickerContentTheme}>
            <DatePicker.Calendar
              theme={DatePickerCalendarTheme}
              labels={englishLabels}
              defaultVisibleDate="2026-10-15"
            />
            <button type="button" onClick={() => setDate('2026-10-20')}>
              Preset
            </button>
            <button type="button" onClick={() => setDate(null)}>
              Clear
            </button>
          </DatePicker.Content>
        </DatePicker>
      );
    };

    render(<Field />);
    await user.click(screen.getByRole('button', { name: 'Add a date' }));

    for (const name of ['Preset', 'Clear']) {
      await user.click(screen.getByRole('button', { name }));
      expect(screen.getByRole('button', { name })).toHaveFocus();
    }

    await user.click(screen.getByRole('button', { name: '2026-10-16' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('button', { name: '16.10.2026' })).toHaveFocus();
  });

  it('closes on Tab from a radio group and stays open before other controls', async () => {
    const user = userEvent.setup();
    const field = (content: React.ReactNode) => (
      <DatePicker defaultValue="2026-10-15">
        <DatePicker.Trigger>Date</DatePicker.Trigger>
        <DatePicker.Content aria-label="Dates" theme={DatePickerContentTheme}>
          <DatePicker.Calendar
            theme={DatePickerCalendarTheme}
            labels={englishLabels}
          />
          {content}
        </DatePicker.Content>
      </DatePicker>
    );
    const { rerender } = render(
      field(
        <>
          <input type="radio" name="preset" aria-label="Week" defaultChecked />
          <input type="radio" name="preset" aria-label="Month" />
        </>
      )
    );
    const trigger = screen.getByRole('button', { name: 'Date' });

    await user.click(trigger);
    await user.tab();
    const week = screen.getByRole('radio', { name: 'Week' });

    expect(week).toHaveFocus();
    expect(fireEvent.keyDown(week, { key: 'Tab' })).toBe(true);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(trigger).toHaveFocus();

    for (const content of [
      <a key="link" href="#more">
        More
      </a>,
      <select key="select" />,
      <textarea key="textarea" />,
      <div key="focusable" role="button" tabIndex={0} />,
      <details key="details">
        <summary>More</summary>
      </details>,
      <div key="note" contentEditable suppressContentEditableWarning>
        Note
      </div>,
    ]) {
      rerender(field(content));
      await user.click(trigger);
      fireEvent.keyDown(screen.getByRole('button', { name: '2026-10-15' }), {
        key: 'Tab',
      });
      expect(screen.getByRole('dialog')).toBeVisible();
      await user.keyboard('{Escape}');
    }

    for (const content of [
      <div key="hidden" hidden>
        <button type="button">Hidden</button>
      </div>,
      <div key="inert" ref={(node) => node?.setAttribute('inert', '')}>
        <button type="button">Inert</button>
      </div>,
      <div key="unreachable" tabIndex={-1} />,
    ]) {
      rerender(field(content));
      await user.click(trigger);
      fireEvent.keyDown(screen.getByRole('button', { name: '2026-10-15' }), {
        key: 'Tab',
      });
      expect(screen.queryByRole('dialog')).toBeNull();
    }
  });

  it.each([
    ['another name', <input key="b" type="radio" name="period" />],
    [
      'another form',
      <form key="b">
        <input type="radio" name="preset" />
      </form>,
    ],
  ])('stays open on Tab before a radio button with %s', (_, next) => {
    render(
      <DatePicker.Content aria-label="Dates" theme={DatePickerContentTheme}>
        <DatePicker.Calendar
          theme={DatePickerCalendarTheme}
          labels={englishLabels}
        />
        <input type="radio" name="preset" aria-label="Week" />
        {next}
      </DatePicker.Content>,
      { wrapper: openWrapper }
    );
    const week = screen.getByRole('radio', { name: 'Week' });

    act(() => week.focus());
    fireEvent.keyDown(week, { key: 'Tab' });
    expect(screen.getByRole('dialog')).toBeVisible();
  });

  it('stays open on Tab between radio buttons without a name', () => {
    render(
      <DatePicker.Content aria-label="Dates" theme={DatePickerContentTheme}>
        <DatePicker.Calendar
          theme={DatePickerCalendarTheme}
          labels={englishLabels}
        />
        <input type="radio" aria-label="Week" />
        <input type="radio" aria-label="Month" />
      </DatePicker.Content>,
      { wrapper: openWrapper }
    );
    const week = screen.getByRole('radio', { name: 'Week' });

    act(() => week.focus());
    fireEvent.keyDown(week, { key: 'Tab' });
    expect(screen.getByRole('dialog')).toBeVisible();
  });

  it('closes when Tab in the popup moves focus out in the order of the browser', () => {
    render(
      <>
        <DatePicker.Content aria-label="Dates" theme={DatePickerContentTheme}>
          <DatePicker.Calendar
            theme={DatePickerCalendarTheme}
            labels={englishLabels}
          />
          <input aria-label="Note" />
        </DatePicker.Content>
        <button type="button">After</button>
      </>,
      { wrapper: openWrapper }
    );
    const note = screen.getByRole('textbox', { name: 'Note' });
    const day = document.querySelector<HTMLElement>(
      '[tabindex="0"][data-day]'
    )!;
    const after = screen.getByRole('button', { name: 'After' });

    /**
     * Focus moves by code after the key is released.
     */
    act(() => day.focus());
    fireEvent.keyDown(day, { key: 'Tab' });
    fireEvent.keyUp(day, { key: 'Tab' });
    act(() => after.focus());
    expect(screen.getByRole('dialog')).toBeVisible();

    act(() => day.focus());
    fireEvent.keyDown(day, { key: 'Tab' });
    act(() => note.focus());
    expect(screen.getByRole('dialog')).toBeVisible();

    act(() => day.focus());
    fireEvent.keyDown(day, { key: 'Tab' });
    act(() => after.focus());
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(after).toHaveFocus();
  });

  it('does not submit the form around the trigger', async () => {
    const user = userEvent.setup();
    const handleSubmit = jest.fn((event: React.FormEvent) =>
      event.preventDefault()
    );

    render(
      <form onSubmit={handleSubmit}>
        <DatePicker.Trigger>Date</DatePicker.Trigger>
        <DatePicker.Button theme={DatePickerButtonTheme}>
          Field
        </DatePicker.Button>
        <button>Submit</button>
      </form>,
      { wrapper }
    );
    await user.click(screen.getByRole('button', { name: 'Date' }));
    await user.click(screen.getByRole('button', { name: 'Field' }));
    expect(handleSubmit).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Submit' }));
    expect(handleSubmit).toHaveBeenCalledTimes(1);
  });

  it('selects nothing by the Enter that opens the popup on its keydown', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();

    const Field = () => {
      const [isOpen, setIsOpen] = React.useState(false);

      return (
        <>
          <DatePicker
            defaultValue="2026-10-15"
            onChange={onChange}
            isOpen={isOpen}
            onOpenChange={(next) => setIsOpen(next)}
          >
            <DatePicker.Trigger>Date</DatePicker.Trigger>
            <DatePicker.Content
              aria-label="Dates"
              theme={DatePickerContentTheme}
            >
              <DatePicker.Calendar
                theme={DatePickerCalendarTheme}
                labels={englishLabels}
              />
            </DatePicker.Content>
          </DatePicker>
          <input aria-label="Note" onKeyDown={() => setIsOpen(true)} />
        </>
      );
    };

    render(<Field />);
    act(() => screen.getByRole('textbox', { name: 'Note' }).focus());
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: '2026-10-15' })).toHaveFocus();
    expect(onChange).not.toHaveBeenCalled();
    await user.keyboard('{Enter}');
    expect(onChange.mock.calls).toEqual([['2026-10-15']]);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('stays closed after Enter in its own field when the trigger opened it on keydown', async () => {
    const user = userEvent.setup();

    const Field = () => {
      const [isOpen, setIsOpen] = React.useState(false);

      return (
        <DatePicker isOpen={isOpen} onOpenChange={(next) => setIsOpen(next)}>
          <DatePicker.Trigger onKeyDown={() => setIsOpen(true)}>
            Date
          </DatePicker.Trigger>
          <DatePicker.Content aria-label="Dates" theme={DatePickerContentTheme}>
            <DatePicker.Calendar
              theme={DatePickerCalendarTheme}
              labels={englishLabels}
            />
            <input aria-label="Note" onKeyDown={() => setIsOpen(false)} />
          </DatePicker.Content>
        </DatePicker>
      );
    };

    render(<Field />);
    act(() => screen.getByRole('button', { name: 'Date' }).focus());
    await user.keyboard('{Enter}');
    expect(screen.getByRole('dialog')).toBeVisible();
    act(() => screen.getByRole('textbox', { name: 'Note' }).focus());
    await user.keyboard('{Enter}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('button', { name: 'Date' })).toHaveFocus();
  });

  it('runs onBlur of the consumer on DatePicker.Trigger', async () => {
    const user = userEvent.setup();
    const handleBlur = jest.fn();

    render(<DatePicker.Trigger onBlur={handleBlur}>Date</DatePicker.Trigger>, {
      wrapper,
    });
    await user.tab();
    expect(handleBlur).not.toHaveBeenCalled();
    await user.tab();
    expect(handleBlur).toHaveBeenCalledTimes(1);
  });

  it('focuses the calendar of a picker inside the content and keeps Tab there', async () => {
    const user = userEvent.setup();

    render(
      <>
        <DatePicker.Trigger>Open</DatePicker.Trigger>
        <DatePicker.Content aria-label="Dates" theme={DatePickerContentTheme}>
          {['2026-10-06', '2026-11-16'].map((date) => (
            <DatePicker key={date} defaultValue={date}>
              <DatePicker.Calendar
                theme={DatePickerCalendarTheme}
                labels={englishLabels}
              />
            </DatePicker>
          ))}
        </DatePicker.Content>
      </>,
      { wrapper }
    );
    await user.click(screen.getByRole('button', { name: 'Open' }));
    expect(screen.getByRole('button', { name: '2026-10-06' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('dialog')).toContainElement(
      document.activeElement as HTMLElement
    );
  });

  it('focuses its own calendar after another grid of the content', async () => {
    const user = userEvent.setup();

    render(
      <>
        <DatePicker.Trigger>Open</DatePicker.Trigger>
        <DatePicker.Content aria-label="Dates" theme={DatePickerContentTheme}>
          <div role="grid" aria-label="Presets" />
          <DatePicker.Calendar
            theme={DatePickerCalendarTheme}
            labels={englishLabels}
          />
        </DatePicker.Content>
      </>,
      { wrapper }
    );
    await user.click(screen.getByRole('button', { name: 'Open' }));
    expect(screen.getByRole('button', { name: '2024-02-29' })).toHaveFocus();
  });

  it('drops the started range of an inline picker inside the popup of another one on Escape', async () => {
    const user = userEvent.setup();

    render(
      <DatePicker.Content aria-label="Dates" theme={DatePickerContentTheme}>
        <DatePicker mode="range">
          <DatePicker.Calendar
            theme={DatePickerCalendarTheme}
            labels={englishLabels}
            defaultVisibleDate="2026-10-06"
          />
        </DatePicker>
      </DatePicker.Content>,
      { wrapper: openWrapper }
    );
    await user.click(screen.getByRole('button', { name: '2026-10-06' }));
    expect(screen.getAllByRole('gridcell', { selected: true })).toHaveLength(1);
    await user.keyboard('{Escape}');
    expect(screen.queryAllByRole('gridcell', { selected: true })).toEqual([]);
    expect(screen.getByRole('dialog')).toBeVisible();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('stays uncontrolled when value and isOpen appear after mounting', async () => {
    const user = userEvent.setup();
    const field = (props: { value?: string; isOpen?: boolean }) => (
      <DatePicker defaultValue="2026-10-15" {...props}>
        <DatePicker.Trigger>
          <DatePicker.Value />
        </DatePicker.Trigger>
        <DatePicker.Content aria-label="Dates" theme={DatePickerContentTheme}>
          <DatePicker.Calendar
            theme={DatePickerCalendarTheme}
            labels={englishLabels}
          />
        </DatePicker.Content>
      </DatePicker>
    );
    const { rerender } = render(field({}));

    rerender(field({ value: '2026-10-20', isOpen: true }));
    expect(screen.queryByRole('dialog')).toBeNull();
    await user.click(screen.getByRole('button', { name: '15.10.2026' }));
    await user.click(screen.getByRole('button', { name: '2026-10-16' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('button', { name: '16.10.2026' })).toBeVisible();
  });

  it('raises the popup by the style of the application', () => {
    render(
      <DatePicker.Content
        aria-label="Dates"
        theme={DatePickerContentTheme}
        style={{ zIndex: 1100 }}
      >
        {null}
      </DatePicker.Content>,
      { wrapper: openWrapper }
    );
    expect(screen.getByRole('dialog')).toHaveStyle({
      position: 'fixed',
      zIndex: 1100,
    });
  });

  it('describes the field with the date only when another text names it', () => {
    render(
      <DatePicker defaultValue="2026-10-06">
        <DatePicker.Trigger asChild>
          <DatePicker.Button theme={DatePickerButtonTheme}>
            <DatePicker.Value />
          </DatePicker.Button>
        </DatePicker.Trigger>
        <DatePicker.Trigger asChild>
          <DatePicker.Button
            theme={DatePickerButtonTheme}
            aria-label="Due date"
          >
            <DatePicker.Value />
          </DatePicker.Button>
        </DatePicker.Trigger>
        <span id="heading">Start date</span>
        <DatePicker.Trigger asChild>
          <DatePicker.Button
            theme={DatePickerButtonTheme}
            aria-labelledby="heading"
          >
            <DatePicker.Value />
          </DatePicker.Button>
        </DatePicker.Trigger>
      </DatePicker>
    );
    const unnamed = screen.getByRole('button', { name: '06.10.2026' });

    expect(unnamed).not.toHaveAttribute('aria-describedby');

    for (const name of ['Due date', 'Start date']) {
      expect(screen.getByRole('button', { name })).toHaveAccessibleDescription(
        '06.10.2026'
      );
    }
  });

  it('leaves the grid cells after the last supported date empty and stops at it', async () => {
    const user = userEvent.setup();

    render(
      <DatePicker defaultValue="9999-12-30">
        <DatePicker.Calendar
          theme={DatePickerCalendarTheme}
          labels={englishLabels}
        />
      </DatePicker>
    );
    const days = Array.from(
      document.querySelectorAll<HTMLButtonElement>('button[data-day]'),
      (button) => button.dataset.day ?? ''
    );

    expect(days.at(-1)).toBe('9999-12-31');
    expect(days.every((day) => /^\d{4}-\d{2}-\d{2}$/.test(day))).toBe(true);
    expect(screen.getAllByRole('gridcell')).toHaveLength(42);
    expect(screen.getByRole('button', { name: 'Next month' })).toBeDisabled();
    expect(
      screen.getByRole('button', { name: 'Previous month' })
    ).toBeEnabled();
    screen.getByRole('button', { name: '9999-12-30' }).focus();
    await user.keyboard('{ArrowRight}{ArrowRight}');
    expect(screen.getByRole('button', { name: '9999-12-31' })).toHaveFocus();
  });

  it('stops at the first supported month', async () => {
    const user = userEvent.setup();

    render(
      <DatePicker defaultValue="0001-01-02">
        <DatePicker.Calendar
          theme={DatePickerCalendarTheme}
          labels={englishLabels}
        />
      </DatePicker>
    );
    expect(
      screen.getByRole('button', { name: 'Previous month' })
    ).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next month' })).toBeEnabled();
    screen.getByRole('button', { name: '0001-01-02' }).focus();
    await user.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(screen.getByRole('button', { name: '0001-01-01' })).toHaveFocus();
  });

  it('leaves a calendar without available days by Tab and Shift+Tab', async () => {
    const user = userEvent.setup();

    render(
      <DatePicker
        defaultValue="2026-10-15"
        minDate="2026-10-20"
        maxDate="2026-10-10"
      >
        <DatePicker.Trigger>Date</DatePicker.Trigger>
        <DatePicker.Content aria-label="Dates" theme={DatePickerContentTheme}>
          <DatePicker.Calendar
            theme={DatePickerCalendarTheme}
            labels={englishLabels}
          />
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

  it('describes a named empty field with the text of the application', () => {
    render(
      <DatePicker>
        <DatePicker.Trigger asChild>
          <DatePicker.Button
            theme={DatePickerButtonTheme}
            aria-label="Due date"
          >
            <DatePicker.Value>Any date</DatePicker.Value>
          </DatePicker.Button>
        </DatePicker.Trigger>
      </DatePicker>
    );

    expect(
      screen.getByRole('button', { name: 'Due date' })
    ).toHaveAccessibleDescription('Any date');
  });

  it('describes a field named by a label element with the selected date', () => {
    const view = (label: React.ReactNode) => (
      <>
        {label}
        <DatePicker defaultValue="2026-10-06">
          <DatePicker.Trigger asChild>
            <DatePicker.Button theme={DatePickerButtonTheme} id="travel">
              <DatePicker.Value />
            </DatePicker.Button>
          </DatePicker.Trigger>
        </DatePicker>
      </>
    );
    const { rerender } = render(view(null));

    expect(screen.getByRole('button')).not.toHaveAccessibleDescription();
    rerender(view(<label htmlFor="travel">Travel date</label>));
    expect(
      screen.getByRole('button', { name: 'Travel date' })
    ).toHaveAccessibleDescription('06.10.2026');
  });

  it('shows the date in a custom trigger and replaces the default icon and text', () => {
    const picker = (text?: string) => (
      <DatePicker defaultValue="2026-10-06">
        <DatePicker.Trigger>
          <DatePicker.Icon theme={DatePickerIconTheme}>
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
