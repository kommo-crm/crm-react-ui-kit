import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';

import { CanvasCentered } from '@storybook-utils/constants';

import { i18n } from '@i18n';

import {
  ColorPill,
  ColorPillPrimarySmallTheme,
  ColorPillPrimaryTheme,
} from '..';

const CONTRACT_STAGE_COLOR = '#FFCE5A';

const CLOSED_WON_STAGE_COLOR = '#87F2C0';

/**
 * Color of the first example in the design.
 */
const DEFAULT_COLOR = '#98CBFF';

/**
 * Stages of the examples in the design.
 */
const STAGE_COLORS: Array<[string, string]> = [
  ['ColorPill', DEFAULT_COLOR],
  ['Contract discussion', CONTRACT_STAGE_COLOR],
  ['Initial contact', '#FFF000'],
  ['Closed - won', CLOSED_WON_STAGE_COLOR],
  ['Paid', '#CCFF66'],
  ['Draft', '#F2F3F4'],
];

/**
 * A light, a dark and a variable background: the variable is light in the
 * default appearance and dark in the alternative one.
 */
const TEXT_COLORS: Array<[string, string]> = [
  ['Contract discussion', CONTRACT_STAGE_COLOR],
  ['Rejected', '#CE3942'],
  ['Draft', 'var(--crm-ui-kit-palette-background-primary)'],
];

const themeMap = {
  ColorPillPrimaryTheme,
  ColorPillPrimarySmallTheme,
};

const USAGE = `
import { ColorPill, ColorPillPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/ColorPill';

function App() {
  return (
    <ColorPill theme={ColorPillPrimaryTheme} backgroundColor="${CONTRACT_STAGE_COLOR}">
      ${i18n.t('Contract discussion')}
    </ColorPill>
  );
}
`;

const ROW_STYLE: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
};

const COLUMN_STYLE: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 14,
};

const NARROW_PARENT_STYLE: React.CSSProperties = {
  display: 'flex',
  width: 150,
  padding: 6,
  border: '1px dashed var(--crm-ui-kit-palette-border-default)',
};

const meta = {
  title: 'Components/ColorPill',
  parameters: {
    ...CanvasCentered,
    docs: {
      source: { code: USAGE, language: 'jsx' },
    },
  },
  component: ColorPill,
  argTypes: {
    theme: {
      control: 'select',
      options: Object.keys(themeMap),
      mapping: themeMap,
    },
    backgroundColor: { control: 'color' },
    as: { control: 'inline-radio', options: ['span', 'button'] },
    children: { control: 'text' },
  },
  args: {
    theme: ColorPillPrimaryTheme,
    backgroundColor: CONTRACT_STAGE_COLOR,
    children: i18n.t('Contract discussion'),
  },
} satisfies Meta<typeof ColorPill>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const StageColors: Story = {
  parameters: {
    controls: { exclude: /^(theme|backgroundColor|children)$/ },
  },
  render: (props) => (
    <div style={COLUMN_STYLE}>
      {[ColorPillPrimaryTheme, ColorPillPrimarySmallTheme].map(
        (theme, index) => (
          <div key={index} style={ROW_STYLE}>
            {STAGE_COLORS.map(([name, color]) => (
              <ColorPill
                key={name}
                {...props}
                theme={theme}
                backgroundColor={color}
              >
                {i18n.t(name)}
              </ColorPill>
            ))}
          </div>
        )
      )}
    </div>
  ),
};

export const TextColors: Story = {
  parameters: {
    controls: { exclude: /^(backgroundColor|children)$/ },
  },
  render: (props) => (
    <div style={ROW_STYLE}>
      {TEXT_COLORS.map(([name, color]) => (
        <ColorPill key={name} {...props} backgroundColor={color}>
          {i18n.t(name)}
        </ColorPill>
      ))}
    </div>
  ),
};

export const Button: Story = {
  args: {
    as: 'button',
    backgroundColor: DEFAULT_COLOR,
    children: i18n.t('Possible duplicate'),
  },
};

export const Ellipsis: Story = {
  parameters: { controls: { exclude: /^(theme|backgroundColor)$/ } },
  args: { children: i18n.t('Long text that will be truncated.') },
  render: (props) => (
    <div style={COLUMN_STYLE}>
      <div style={NARROW_PARENT_STYLE}>
        <ColorPill
          {...props}
          theme={ColorPillPrimarySmallTheme}
          backgroundColor={CONTRACT_STAGE_COLOR}
        />
      </div>
      <div style={NARROW_PARENT_STYLE}>
        <ColorPill
          {...props}
          theme={ColorPillPrimaryTheme}
          backgroundColor={CLOSED_WON_STAGE_COLOR}
        />
      </div>
    </div>
  ),
};

export const ColorPillPrimaryThemeStory: Story = {
  tags: ['!dev'],
  args: {
    theme: ColorPillPrimaryTheme,
    backgroundColor: DEFAULT_COLOR,
    children: i18n.t('ColorPill'),
  },
};

export const ColorPillPrimarySmallThemeStory: Story = {
  tags: ['!dev'],
  args: {
    theme: ColorPillPrimarySmallTheme,
    backgroundColor: DEFAULT_COLOR,
    children: i18n.t('ColorPill'),
  },
};
