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
  type DatePickerMask,
  type DatePickerProps,
} from '..';

const USAGE = `
import { DatePicker, DatePickerPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/DatePicker';

<DatePicker theme={DatePickerPrimaryTheme} defaultValue="2026-10-06">
  <DatePicker.Trigger asChild>
    <DatePicker.Input aria-label="Travel date" />
  </DatePicker.Trigger>
  <DatePicker.Popup aria-label="Choose a travel date">
    <DatePicker.Calendar aria-label="Travel calendar" />
  </DatePicker.Popup>
</DatePicker>`;

const renderPicker = (props: DatePickerProps, mask?: DatePickerMask) => {
  return (
    <DatePicker {...props}>
      <DatePicker.Trigger asChild>
        <DatePicker.Input aria-label={i18n.t('Travel date')} mask={mask} />
      </DatePicker.Trigger>
      <DatePicker.Popup aria-label={i18n.t('Choose a travel date')}>
        <DatePicker.Calendar aria-label={i18n.t('Travel calendar')} />
      </DatePicker.Popup>
    </DatePicker>
  );
};

const meta = {
  title: 'Components/DatePicker',
  component: DatePicker,
  parameters: {
    ...CanvasCentered,
  },
  args: { theme: DatePickerPrimaryTheme, children: null },
  argTypes: {
    theme: {
      control: 'select',
      options: ['DatePickerPrimaryTheme'],
      mapping: { DatePickerPrimaryTheme },
    },
    mode: { control: false },
  },
  render: (props) => renderPicker(props),
} satisfies Meta<typeof DatePicker>;

export default meta;
export const Default: StoryObj<typeof meta> = {
  args: { defaultValue: '2026-10-06' },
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
  args: Default.args,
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

const masks: DatePickerMask[] = [
  'DD.MM.YYYY',
  'DD/MM/YYYY',
  'MM/DD/YYYY',
  'YYYY/MM/DD',
  'YYYY-MM-DD',
];

const DateMaskExample = (props: DatePickerProps) => {
  const id = React.useId();
  const [mask, setMask] = React.useState<DatePickerMask>('MM/DD/YYYY');

  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <div>
        <label htmlFor={id}>{i18n.t('Date format')}</label>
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
  args: Default.args,
  render: (props) => <DateMaskExample {...props} />,
};

export const CalendarLabels: StoryObj<typeof meta> = {
  args: {
    ...Default.args,
    locale: 'es-ES',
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
    locale: 'en-US',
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
  args: Default.args,
};
