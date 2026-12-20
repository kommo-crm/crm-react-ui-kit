import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { useArgs } from '@storybook/preview-api';

import { CanvasCentered } from '@storybook-utils/constants';
import { i18n } from '@i18n';

import { DatePicker, DatePickerTheme, type DatePickerProps } from '..';

const USAGE = `
import { DatePicker, DatePickerTheme } from '@kommo-crm/crm-react-ui-kit/DatePicker';

<DatePicker theme={DatePickerTheme} defaultValue="2026-10-06">
  <DatePicker.Input aria-label="Travel date" />
  <DatePicker.Popup>
    <DatePicker.Calendar aria-label="Travel calendar" />
  </DatePicker.Popup>
</DatePicker>`;

function renderPicker(props: DatePickerProps) {
  return (
    <DatePicker {...props}>
      <DatePicker.Input aria-label={i18n.t('Travel date')} />
      <DatePicker.Popup>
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
    docs: { source: { code: USAGE, language: 'jsx' } },
  },
  args: { theme: DatePickerTheme, children: null },
  argTypes: {
    theme: {
      control: 'select',
      options: ['DatePickerTheme'],
      mapping: { DatePickerTheme },
    },
    mode: { control: false },
  },
  render: renderPicker,
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = { args: { defaultValue: '2026-10-06' } };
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
export const Theme: Story = { tags: ['!dev'], args: Default.args };
