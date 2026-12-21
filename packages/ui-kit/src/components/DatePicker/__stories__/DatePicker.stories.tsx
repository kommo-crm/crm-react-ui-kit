import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { useArgs } from '@storybook/preview-api';

import { CanvasCentered } from '@storybook-utils/constants';
import { i18n } from '@i18n';

import { Button, ButtonPrimaryTheme } from '../../Button';
import {
  Select,
  SelectArrowTheme,
  SelectButtonLightTheme,
  SelectItemTheme,
  SelectListTheme,
  SelectRootTheme,
} from '../../Select';
import {
  DatePicker,
  DatePickerPrimaryTheme,
  type DatePickerCalendarProps,
  type DatePickerMask,
  type DatePickerProps,
} from '..';

import type { DatePickerStoryProps } from './DatePicker.story.props';

const USAGE = `
import { DatePicker, DatePickerPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/DatePicker';

<DatePicker theme={DatePickerPrimaryTheme} defaultValue="2026-10-06">
  <DatePicker.Trigger asChild>
    <DatePicker.Input aria-label="${i18n.t('Travel date')}" mask="DD.MM.YYYY">
      <DatePicker.Input.Icon />
      <DatePicker.Input.Value />
    </DatePicker.Input>
  </DatePicker.Trigger>
  <DatePicker.Popup aria-label="${i18n.t('Choose a travel date')}">
    <DatePicker.Calendar aria-label="${i18n.t('Travel calendar')}" captionFormat="month-year" />
  </DatePicker.Popup>
</DatePicker>`;

const masks: DatePickerMask[] = [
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

### \`DatePicker.Input\`

| ${i18n.t('Name')} | ${i18n.t('Default')} | ${i18n.t('Description')} |
| --- | --- | --- |
| \`mask\` | \`'DD.MM.YYYY'\` | ${i18n.t('datepicker-input-mask')} ${masks.map((mask) => `\`${mask}\``).join(', ')}. |
| \`children\` | \`Input.Icon\`, \`Input.Value\` | ${i18n.t('datepicker-input-slots')} |

### \`DatePicker.Popup\`

| ${i18n.t('Name')} | ${i18n.t('Default')} | ${i18n.t('Description')} |
| --- | --- | --- |
| \`aria-label\` | \`'Calendar'\` | ${i18n.t('datepicker-popup-label')} |
| \`children\` | — | ${i18n.t('datepicker-popup-children')} |

### \`DatePicker.Calendar\`

| ${i18n.t('Name')} | ${i18n.t('Default')} | ${i18n.t('Description')} |
| --- | --- | --- |
| \`captionFormat\` | \`'month-year'\` | ${i18n.t('datepicker-calendar-caption')} \`'month-year'\`, \`'month'\`. |
`;

const renderPicker = (
  props: DatePickerProps,
  mask?: DatePickerMask,
  captionFormat?: DatePickerCalendarProps['captionFormat']
) => {
  return (
    <DatePicker {...props}>
      <DatePicker.Trigger asChild>
        <DatePicker.Input aria-label={i18n.t('Travel date')} mask={mask}>
          <DatePicker.Input.Icon />
          <DatePicker.Input.Value />
        </DatePicker.Input>
      </DatePicker.Trigger>
      <DatePicker.Popup aria-label={i18n.t('Choose a travel date')}>
        <DatePicker.Calendar
          aria-label={i18n.t('Travel calendar')}
          captionFormat={captionFormat}
        />
      </DatePicker.Popup>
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
  args: { theme: DatePickerPrimaryTheme, children: null },
  argTypes: {
    children: { control: false },
    theme: {
      control: 'select',
      options: ['DatePickerPrimaryTheme'],
      mapping: { DatePickerPrimaryTheme },
    },
    mode: { control: false },
  },
  render: ({ mask, captionFormat, ...props }) =>
    renderPicker(props, mask, captionFormat),
} satisfies Meta<DatePickerStoryProps>;

export default meta;

const defaultArgs = { defaultValue: '2026-10-06' };

export const Default: StoryObj<typeof meta> = {
  args: {
    ...defaultArgs,
    mask: 'DD.MM.YYYY',
    captionFormat: 'month-year',
  },
  argTypes: {
    mask: {
      control: 'select',
      options: masks,
      description: i18n.t('datepicker-input-mask'),
      table: {
        category: 'DatePicker.Input',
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
      <DatePicker.Popup aria-label={i18n.t('Choose a meeting date')}>
        <DatePicker.Calendar />
      </DatePicker.Popup>
    </DatePicker>
  ),
};

const DateMaskExample = (props: DatePickerProps) => {
  const id = React.useId();
  const [mask, setMask] = React.useState<DatePickerMask>('MM/DD/YYYY');

  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <div>
        <label
          htmlFor={id}
          style={{ color: 'var(--crm-ui-kit-palette-text-primary)' }}
        >
          {i18n.t('Date format')}
        </label>
        <Select.Root
          theme={SelectRootTheme}
          value={{ value: mask, option: mask }}
          onChange={(item) => {
            const next = masks.find((format) => format === item.value);

            if (next) {
              setMask(next);
            }
          }}
        >
          <Select.Button id={id} theme={SelectButtonLightTheme}>
            <Select.Value />
            <Select.Arrow theme={SelectArrowTheme} />
          </Select.Button>
          <Select.List theme={SelectListTheme}>
            {masks.map((format, index) => (
              <Select.Item
                key={format}
                theme={SelectItemTheme}
                item={{ value: format, option: format }}
                index={index}
              />
            ))}
          </Select.List>
        </Select.Root>
      </div>
      {renderPicker(props, mask)}
    </div>
  );
};

export const DateMask: StoryObj<typeof meta> = {
  args: defaultArgs,
  render: (props) => <DateMaskExample {...props} />,
};

export const CalendarLabels: StoryObj<typeof meta> = {
  args: {
    ...defaultArgs,
    monthNames: [
      'Enero',
      'Febrero',
      'Marzo',
      'Abril',
      'Mayo',
      'Junio',
      'Julio',
      'Agosto',
      'Septiembre',
      'Octubre',
      'Noviembre',
      'Diciembre',
    ],
    weekdayNames: ['Do', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá'],
    weekStart: 1,
  },
  render: (props) => (
    <DatePicker {...props}>
      <DatePicker.Calendar />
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
    weekStart: 0,
  },
  render: (props) => (
    <DatePicker {...props}>
      <DatePicker.Calendar captionFormat="month" />
    </DatePicker>
  ),
};

export const Theme: StoryObj<typeof meta> = {
  tags: ['!dev'],
  args: defaultArgs,
};
