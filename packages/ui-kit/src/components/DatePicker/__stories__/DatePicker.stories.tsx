import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { useArgs } from '@storybook/preview-api';

import { CanvasCentered } from '@storybook-utils/constants';
import { i18n } from '@i18n';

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

function renderPicker(props: DatePickerProps, mask?: DatePickerMask) {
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
}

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
type Story = StoryObj<typeof meta>;
export const Default: Story = {
  args: { defaultValue: '2026-10-06' },
  parameters: { docs: { source: { code: USAGE, language: 'jsx' } } },
};
export const DateRange: Story = {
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
export const CustomTrigger: Story = {
  args: Default.args,
  render: (props) => (
    <DatePicker {...props}>
      <DatePicker.Trigger asChild>
        <button type="button">{i18n.t('Reschedule meeting')}</button>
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

function DateMaskExample(props: DatePickerProps) {
  const [mask, setMask] = React.useState<DatePickerMask>('MM/DD/YYYY');

  return (
    <>
      <label>
        {i18n.t('Date format')}
        <select
          value={mask}
          onChange={(event) => setMask(event.target.value as DatePickerMask)}
        >
          {masks.map((format) => (
            <option key={format}>{format}</option>
          ))}
        </select>
      </label>
      {renderPicker(props, mask)}
    </>
  );
}

export const DateMask: Story = {
  args: Default.args,
  render: (props) => <DateMaskExample {...props} />,
};

export const InlineRange: Story = {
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

export const Theme: Story = { tags: ['!dev'], args: Default.args };
