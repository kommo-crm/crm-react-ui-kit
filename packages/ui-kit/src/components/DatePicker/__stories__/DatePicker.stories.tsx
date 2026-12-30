import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { useArgs } from '@storybook/preview-api';

import { CanvasCentered } from '@storybook-utils/constants';
import { i18n } from '@i18n';

import { Button, ButtonPrimaryTheme } from '@ui-kit/components/Button';
import {
  Select,
  SelectArrowTheme,
  SelectButtonLightTheme,
  SelectItemTheme,
  SelectListTheme,
  SelectRootTheme,
} from '@ui-kit/components/Select';

import {
  DatePicker,
  DatePickerButtonTheme,
  DatePickerCalendarTheme,
  DatePickerContentTheme,
  DatePickerIconTheme,
  type DatePickerCalendarProps,
  type DatePickerFormat,
  type DatePickerProps,
} from '..';

import { englishLabels, spanishLabels } from './DatePicker.labels';
import type { DatePickerStoryProps } from './DatePicker.story.props';

const USAGE = `
import {
  DatePicker,
  DatePickerButtonTheme,
  DatePickerCalendarTheme,
  DatePickerContentTheme,
  DatePickerIconTheme,
} from '@kommo-crm/crm-react-ui-kit/DatePicker';

const labels = {
  months: [
    'January', 'February', 'March', 'April', 'May', 'June', 'July',
    'August', 'September', 'October', 'November', 'December',
  ],
  weekdays: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
};

<DatePicker defaultValue="2026-10-06">
  <DatePicker.Trigger asChild>
    <DatePicker.Button
      theme={DatePickerButtonTheme}
      aria-label="${i18n.t('Travel date')}"
    >
      <DatePicker.Icon theme={DatePickerIconTheme} />
      <DatePicker.Value format="DD.MM.YYYY" />
    </DatePicker.Button>
  </DatePicker.Trigger>
  <DatePicker.Content
    theme={DatePickerContentTheme}
    aria-label="${i18n.t('Choose a travel date')}"
  >
    <DatePicker.Calendar
      theme={DatePickerCalendarTheme}
      labels={labels}
      aria-label="${i18n.t('Travel calendar')}"
      captionFormat="month-year"
    />
  </DatePicker.Content>
</DatePicker>`;

const formats: DatePickerFormat[] = [
  'DD.MM.YYYY',
  'DD/MM/YYYY',
  'MM/DD/YYYY',
  'YYYY/MM/DD',
  'YYYY-MM-DD',
];

export const PUBLIC_API = `
### \`DatePicker.Trigger\`

| ${i18n.t('Name')} | ${i18n.t('Default')} | ${i18n.t('Description')} |
| --- | --- | --- |
| \`asChild\` | \`false\` | ${i18n.t('Uses one focusable child that forwards its props and ref. By default, the trigger renders a button.')} |

### \`DatePicker.Button\`

| ${i18n.t('Name')} | ${i18n.t('Default')} | ${i18n.t('Description')} |
| --- | --- | --- |
| \`theme\` | — | ${i18n.t('Theme')}: \`DatePickerButtonTheme\`. |
| \`children\` | — | ${i18n.t('Content of the field, typically `DatePicker.Icon` and `DatePicker.Value`.')} |

### \`DatePicker.Icon\`

| ${i18n.t('Name')} | ${i18n.t('Default')} | ${i18n.t('Description')} |
| --- | --- | --- |
| \`theme\` | — | ${i18n.t('Theme')}: \`DatePickerIconTheme\`. |
| \`children\` | — | ${i18n.t('Icon to show instead of the calendar icon.')} |

### \`DatePicker.Value\`

| ${i18n.t('Name')} | ${i18n.t('Default')} | ${i18n.t('Description')} |
| --- | --- | --- |
| \`format\` | \`'DD.MM.YYYY'\` | ${i18n.t('Display format for the selected date and both endpoints of a range. Selection values stay in YYYY-MM-DD format.')} ${formats.map((format) => `\`${format}\``).join(', ')}. |
| \`children\` | — | ${i18n.t('Text to show instead of the formatted selection.')} |

### \`DatePicker.Content\`

| ${i18n.t('Name')} | ${i18n.t('Default')} | ${i18n.t('Description')} |
| --- | --- | --- |
| \`theme\` | — | ${i18n.t('Theme')}: \`DatePickerContentTheme\`. |
| \`aria-label\` | \`'Calendar'\` | ${i18n.t('Accessible name of the dialog.')} |
| \`children\` | — | ${i18n.t('Dialog content, typically `DatePicker.Calendar`.')} |

### \`DatePicker.Calendar\`

| ${i18n.t('Name')} | ${i18n.t('Default')} | ${i18n.t('Description')} |
| --- | --- | --- |
| \`theme\` | — | ${i18n.t('Theme')}: \`DatePickerCalendarTheme\`. |
| \`labels\` | — | ${i18n.t('Texts of the calendar: month names from January, short weekday names from Sunday and the names of the two month arrows. Required.')} |
| \`weekStart\` | \`1\` | ${i18n.t('First weekday, from 0 for Sunday to 6 for Saturday.')} |
| \`captionFormat\` | \`'month-year'\` | ${i18n.t('Shows the month and year or just the month. The accessible name of the grid includes the year in both formats.')} \`'month-year'\`, \`'month'\`. |
| \`defaultVisibleDate\` | ${i18n.t('Today')} | ${i18n.t('Day to open on while nothing is selected, in YYYY-MM-DD format. Sets the visible month and the day that takes focus, without selecting it. A popup reads it on every opening.')} |
| \`onVisibleMonthChange\` | — | ${i18n.t('Reports the month on screen in YYYY-MM format. Runs when the calendar mounts, for a popup on every opening, and whenever another month is shown.')} |
`;

const renderPicker = (
  props: DatePickerProps,
  format?: DatePickerFormat,
  captionFormat?: DatePickerCalendarProps['captionFormat']
) => {
  return (
    <DatePicker {...props}>
      <DatePicker.Trigger asChild>
        <DatePicker.Button
          theme={DatePickerButtonTheme}
          aria-label={i18n.t('Travel date')}
        >
          <DatePicker.Icon theme={DatePickerIconTheme} />
          <DatePicker.Value format={format} />
        </DatePicker.Button>
      </DatePicker.Trigger>
      <DatePicker.Content
        theme={DatePickerContentTheme}
        aria-label={i18n.t('Choose a travel date')}
      >
        <DatePicker.Calendar
          theme={DatePickerCalendarTheme}
          labels={englishLabels}
          aria-label={i18n.t('Travel calendar')}
          captionFormat={captionFormat}
        />
      </DatePicker.Content>
    </DatePicker>
  );
};

const meta = {
  title: 'Components/DatePicker',
  excludeStories: ['PUBLIC_API'],
  component: DatePicker,
  parameters: {
    ...CanvasCentered,
  },
  args: {
    children: null,
  },
  argTypes: {
    children: { control: false },
    mode: { control: false },
    /**
     * Storybook gives a prop named `*Date` a date control, which passes
     * milliseconds instead of a YYYY-MM-DD string.
     */
    minDate: { control: 'text' },
    maxDate: { control: 'text' },
  },
  render: ({ format, captionFormat, ...props }) =>
    renderPicker(props, format, captionFormat),
} satisfies Meta<DatePickerStoryProps>;

export default meta;

const defaultArgs = { defaultValue: '2026-10-06' };

export const Default: StoryObj<typeof meta> = {
  args: {
    ...defaultArgs,
    format: 'DD.MM.YYYY',
    captionFormat: 'month-year',
  },
  argTypes: {
    format: {
      control: 'select',
      options: formats,
      description: i18n.t(
        'Display format for the selected date and both endpoints of a range. Selection values stay in YYYY-MM-DD format.'
      ),
      table: {
        category: 'DatePicker.Value',
        defaultValue: { summary: 'DD.MM.YYYY' },
      },
    },
    captionFormat: {
      control: 'select',
      options: ['month-year', 'month'],
      description: i18n.t(
        'Shows the month and year or just the month. The accessible name of the grid includes the year in both formats.'
      ),
      table: {
        category: 'DatePicker.Calendar',
        defaultValue: { summary: 'month-year' },
      },
    },
  },
  parameters: { docs: { source: { code: USAGE, language: 'jsx' } } },
};
export const DateRange: StoryObj<typeof meta> = {
  name: i18n.t('Date range'),
  args: { mode: 'range', value: { start: '2026-10-06', end: '2026-10-10' } },
  render: (props) => {
    const [, updateArgs] = useArgs();

    return renderPicker({
      ...props,
      mode: 'range',
      value: typeof props.value === 'string' ? null : props.value,
      onChange: (value) => updateArgs({ value }),
      defaultValue: null,
    });
  },
};
export const CustomTrigger: StoryObj<typeof meta> = {
  args: defaultArgs,
  render: (props) => (
    <DatePicker {...props}>
      <DatePicker.Trigger asChild>
        <Button theme={ButtonPrimaryTheme}>
          {i18n.t('Reschedule meeting')}
        </Button>
      </DatePicker.Trigger>
      <DatePicker.Content
        theme={DatePickerContentTheme}
        aria-label={i18n.t('Choose a meeting date')}
      >
        <DatePicker.Calendar
          theme={DatePickerCalendarTheme}
          labels={englishLabels}
        />
      </DatePicker.Content>
    </DatePicker>
  ),
};

const DateFormatExample = (props: DatePickerProps) => {
  const id = React.useId();
  const [format, setFormat] = React.useState<DatePickerFormat>('MM/DD/YYYY');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div>
        <label
          htmlFor={id}
          style={{ color: 'var(--crm-ui-kit-palette-text-primary)' }}
        >
          {i18n.t('Date format')}
        </label>
        <Select.Root
          theme={SelectRootTheme}
          value={{ value: format, option: format }}
          onChange={(item) => {
            const next = formats.find((option) => option === item.value);

            if (next) {
              setFormat(next);
            }
          }}
        >
          <Select.Button id={id} theme={SelectButtonLightTheme}>
            <Select.Value />
            <Select.Arrow theme={SelectArrowTheme} />
          </Select.Button>
          <Select.List theme={SelectListTheme}>
            {formats.map((option, index) => (
              <Select.Item
                key={option}
                theme={SelectItemTheme}
                item={{ value: option, option }}
                index={index}
              />
            ))}
          </Select.List>
        </Select.Root>
      </div>
      {renderPicker(props, format)}
    </div>
  );
};

export const DateFormat: StoryObj<typeof meta> = {
  args: defaultArgs,
  render: (props) => <DateFormatExample {...props} />,
};

export const CalendarLabels: StoryObj<typeof meta> = {
  args: defaultArgs,
  render: (props) => (
    <DatePicker {...props}>
      <DatePicker.Calendar
        theme={DatePickerCalendarTheme}
        labels={spanishLabels}
      />
    </DatePicker>
  ),
};

export const OpeningDate: StoryObj<typeof meta> = {
  render: (props) => (
    <DatePicker {...props}>
      <DatePicker.Trigger asChild>
        <DatePicker.Button
          theme={DatePickerButtonTheme}
          aria-label={i18n.t('Travel date')}
        >
          <DatePicker.Icon theme={DatePickerIconTheme} />
          <DatePicker.Value />
        </DatePicker.Button>
      </DatePicker.Trigger>
      <DatePicker.Content
        theme={DatePickerContentTheme}
        aria-label={i18n.t('Choose a travel date')}
      >
        <DatePicker.Calendar
          theme={DatePickerCalendarTheme}
          labels={englishLabels}
          defaultVisibleDate="2027-02-10"
        />
      </DatePicker.Content>
    </DatePicker>
  ),
};

export const InlineRange: StoryObj<typeof meta> = {
  args: {
    mode: 'range',
    defaultValue: { start: '2026-10-06', end: '2026-10-10' },
    minDate: '2026-10-05',
    maxDate: '2026-10-20',
    maxRangeDays: 7,
  },
  render: (props) => (
    <DatePicker {...props}>
      <DatePicker.Calendar
        theme={DatePickerCalendarTheme}
        labels={englishLabels}
        weekStart={0}
        captionFormat="month"
      />
    </DatePicker>
  ),
};

export const Theme: StoryObj<typeof meta> = {
  tags: ['!dev'],
  args: defaultArgs,
};
