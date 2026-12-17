import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';

import { CanvasCentered } from '@storybook-utils/constants';

import { i18n } from '@i18n';

import { Pill, PillPrimaryTheme, type PillProps } from '..';

const themeMap = {
  PillPrimaryTheme,
};

const USAGE = `
import { Pill, PillPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/Pill';

function App() {
  return <Pill theme={PillPrimaryTheme}>${i18n.t('Value')}</Pill>;
}
`;

const ROW_STYLE: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
};

const NARROW_PARENT_STYLE: React.CSSProperties = {
  width: 120,
};

const sizes: Array<PillProps['size']> = ['s', 'm'];

const valueColors: Array<Partial<PillProps>> = [
  { backgroundColor: 'rgba(134, 192, 252, 0.3)', borderColor: '#86c0fc' },
  { backgroundColor: 'rgba(255, 143, 146, 0.3)', borderColor: '#ff8f92' },
  {
    backgroundColor: '#10599d',
    borderColor: '#10599d',
    textColor: '#ffffff',
  },
];

const meta = {
  title: 'Components/Pill',
  parameters: {
    ...CanvasCentered,
    docs: {
      source: { code: USAGE, language: 'jsx' },
    },
  },
  component: Pill,
  argTypes: {
    theme: {
      control: 'select',
      options: Object.keys(themeMap),
      mapping: themeMap,
    },
    size: { control: 'inline-radio', options: sizes },
    children: { control: 'text' },
    title: { control: 'text' },
    backgroundColor: { control: 'color' },
    borderColor: { control: 'color' },
    textColor: { control: 'color' },
  },
  args: {
    theme: PillPrimaryTheme,
    size: 'm',
    children: i18n.t('Value'),
    isFocused: false,
    isInvalid: false,
    isDisabled: false,
  },
} satisfies Meta<typeof Pill>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Sizes: Story = {
  parameters: { controls: { exclude: /size/ } },
  render: (props) => (
    <div style={ROW_STYLE}>
      {sizes.map((size) => (
        <Pill key={size} {...props} size={size} />
      ))}
    </div>
  ),
};

export const States: Story = {
  parameters: { controls: { exclude: /^is/ } },
  render: (props) => (
    <div style={ROW_STYLE}>
      <Pill {...props} />
      <Pill {...props} isFocused />
      <Pill {...props} isInvalid />
      <Pill {...props} isDisabled />
    </div>
  ),
};

export const ValueColors: Story = {
  parameters: { controls: { exclude: /Color$/ } },
  render: (props) => (
    <div style={ROW_STYLE}>
      {valueColors.map((colors) => (
        <Pill key={colors.borderColor} {...props} {...colors} />
      ))}
    </div>
  ),
};

export const Ellipsis: Story = {
  args: { children: i18n.t('Long text that will be truncated.') },
  render: (props) => (
    <div style={NARROW_PARENT_STYLE}>
      <Pill {...props} />
    </div>
  ),
};

export const PillPrimary: Story = {
  tags: ['!dev'],
  args: { theme: PillPrimaryTheme },
};
