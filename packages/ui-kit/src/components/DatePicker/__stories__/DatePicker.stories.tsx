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
  DatePickerPrimaryTheme,
  type DatePickerCalendarProps,
  type DatePickerFormat,
  type DatePickerProps,
} from '..';

import { englishLabels, spanishLabels } from './DatePicker.labels';
import type { DatePickerStoryProps } from './DatePicker.story.props';

const USAGE = `
import { DatePicker, DatePickerPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/DatePicker';

const labels = {
  months: [
    'January', 'February', 'March', 'April', 'May', 'June', 'July',
    'August', 'September', 'October', 'November', 'December',
  ],
  weekdays: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
};

<DatePicker theme={DatePickerPrimaryTheme} defaultValue="2026-10-06">
  <DatePicker.Trigger asChild>
    <DatePicker.Button aria-label="${i18n.t('Travel date')}">
      <DatePicker.Icon />
      <DatePicker.Value format="DD.MM.YYYY" />
    </DatePicker.Button>
  </DatePicker.Trigger>
  <DatePicker.Content aria-label="${i18n.t('Choose a travel date')}">
    <DatePicker.Calendar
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
| \`asChild\` | \`false\` | ${i18n.t('datepicker-trigger-as-child')} |

### \`DatePicker.Button\`

| ${i18n.t('Name')} | ${i18n.t('Default')} | ${i18n.t('Description')} |
| --- | --- | --- |
| \`children\` | — | ${i18n.t('datepicker-button-children')} |

### \`DatePicker.Icon\`

| ${i18n.t('Name')} | ${i18n.t('Default')} | ${i18n.t('Description')} |
| --- | --- | --- |
| \`children\` | — | ${i18n.t('datepicker-icon-children')} |

### \`DatePicker.Value\`

| ${i18n.t('Name')} | ${i18n.t('Default')} | ${i18n.t('Description')} |
| --- | --- | --- |
| \`format\` | \`'DD.MM.YYYY'\` | ${i18n.t('datepicker-value-format')} ${formats.map((format) => `\`${format}\``).join(', ')}. |
| \`children\` | — | ${i18n.t('datepicker-value-children')} |

### \`DatePicker.Content\`

| ${i18n.t('Name')} | ${i18n.t('Default')} | ${i18n.t('Description')} |
| --- | --- | --- |
| \`aria-label\` | \`'Calendar'\` | ${i18n.t('datepicker-content-label')} |
| \`children\` | — | ${i18n.t('datepicker-content-children')} |

### \`DatePicker.Calendar\`

| ${i18n.t('Name')} | ${i18n.t('Default')} | ${i18n.t('Description')} |
| --- | --- | --- |
| \`labels\` | — | ${i18n.t('datepicker-calendar-labels')} |
| \`weekStart\` | \`1\` | ${i18n.t('datepicker-calendar-week-start')} |
| \`captionFormat\` | \`'month-year'\` | ${i18n.t('datepicker-calendar-caption')} \`'month-year'\`, \`'month'\`. |
| \`defaultVisibleDate\` | ${i18n.t('Today')} | ${i18n.t('datepicker-calendar-default-visible-date')} |
| \`onVisibleMonthChange\` | — | ${i18n.t('datepicker-calendar-on-visible-month-change')} |
`;

const renderPicker = (
  props: DatePickerProps,
  format?: DatePickerFormat,
  captionFormat?: DatePickerCalendarProps['captionFormat']
) => {
  return (
    <DatePicker {...props}>
      <DatePicker.Trigger asChild>
        <DatePicker.Button aria-label={i18n.t('Travel date')}>
          <DatePicker.Icon />
          <DatePicker.Value format={format} />
        </DatePicker.Button>
      </DatePicker.Trigger>
      <DatePicker.Content aria-label={i18n.t('Choose a travel date')}>
        <DatePicker.Calendar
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
    theme: DatePickerPrimaryTheme,
    children: null,
  },
  argTypes: {
    children: { control: false },
    theme: {
      control: 'select',
      options: ['DatePickerPrimaryTheme'],
      mapping: { DatePickerPrimaryTheme },
    },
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
      description: i18n.t('datepicker-value-format'),
      table: {
        category: 'DatePicker.Value',
        defaultValue: { summary: 'DD.MM.YYYY' },
      },
    },
    captionFormat: {
      control: 'select',
      options: ['month-year', 'month'],
      description: i18n.t('datepicker-calendar-caption'),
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
      <DatePicker.Content aria-label={i18n.t('Choose a meeting date')}>
        <DatePicker.Calendar labels={englishLabels} />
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
      <DatePicker.Calendar labels={spanishLabels} />
    </DatePicker>
  ),
};

export const OpeningDate: StoryObj<typeof meta> = {
  render: (props) => (
    <DatePicker {...props}>
      <DatePicker.Trigger asChild>
        <DatePicker.Button aria-label={i18n.t('Travel date')}>
          <DatePicker.Icon />
          <DatePicker.Value />
        </DatePicker.Button>
      </DatePicker.Trigger>
      <DatePicker.Content aria-label={i18n.t('Choose a travel date')}>
        <DatePicker.Calendar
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
