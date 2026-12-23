import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';

import { CanvasCentered } from '@storybook-utils/constants';
import { LabelWrapper } from '@storybook-utils/components';

import { i18n } from '@i18n';

import {
  Pill,
  PillPrimarySmallTheme,
  PillPrimaryTheme,
  type PillProps,
} from '..';

const themeMap = {
  'Primary': PillPrimaryTheme,
  'Primary Small': PillPrimarySmallTheme,
};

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

/**
 * Default, Focus, Invalid, Disabled: Focus is the pill a field makes focusable.
 * One element of a page has focus at a time, so the caption says how to see it.
 */
const renderStates = (props: PillProps) => (
  <div style={ROW_STYLE}>
    <LabelWrapper text={i18n.t('Default')}>
      <Pill {...props} />
    </LabelWrapper>
    <LabelWrapper text={i18n.t('Focus on click')}>
      <Pill {...props} tabIndex={-1} />
    </LabelWrapper>
    <LabelWrapper text={i18n.t('Invalid')}>
      <Pill {...props} isInvalid />
    </LabelWrapper>
    <LabelWrapper text={i18n.t('Disabled')}>
      <Pill {...props} isDisabled />
    </LabelWrapper>
  </div>
);

const meta = {
  title: 'Components/Pill',
  parameters: {
    ...CanvasCentered,
  },
  component: Pill,
  argTypes: {
    theme: {
      control: 'select',
      options: Object.keys(themeMap),
      mapping: themeMap,
    },
    children: { control: 'text' },
    as: { control: 'select', options: ['span', 'button'] },
    backgroundColor: { control: 'color' },
    color: { control: 'color' },
    borderColor: { control: 'color' },
  },
  args: {
    theme: PillPrimaryTheme,
    children: i18n.t('Value'),
    isInvalid: false,
    isDisabled: false,
  },
} satisfies Meta<typeof Pill>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  parameters: {
    docs: {
      source: {
        language: 'tsx',
        code: `import { Pill, PillPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/Pill';

<Pill theme={PillPrimaryTheme}>${i18n.t('Value')}</Pill>`,
      },
    },
  },
};

/**
 * The color of a tag goes to `backgroundColor` and `borderColor` as is: the theme draws
 * `backgroundColor` with the opacity 0.3.
 */
export const TagColor: Story = {
  args: {
    theme: PillPrimarySmallTheme,
    backgroundColor: '#10599D',
    borderColor: '#10599D',
  },
  parameters: {
    docs: {
      source: {
        language: 'tsx',
        code: `import { Pill, PillPrimarySmallTheme } from '@kommo-crm/crm-react-ui-kit/Pill';

<Pill theme={PillPrimarySmallTheme} backgroundColor="#10599D" borderColor="#10599D">
  ${i18n.t('Value')}
</Pill>`,
      },
    },
  },
};

/**
 * One element of a page has focus at a time: the story focuses the pill of
 * the first row and the one of the second row gets focus on a click.
 */
export const States: Story = {
  parameters: {
    controls: {
      exclude: /^(theme|as|is.*|backgroundColor|color|borderColor)$/,
    },
  },
  render: (props) => (
    <div style={COLUMN_STYLE}>
      {renderStates({ ...props, theme: PillPrimaryTheme })}
      {renderStates({ ...props, theme: PillPrimarySmallTheme })}
    </div>
  ),
  play: ({ canvasElement }) => {
    canvasElement.querySelector<HTMLElement>('[tabindex="-1"]')?.focus();
  },
};

export const PrimaryStates: Story = {
  tags: ['!dev'],
  args: { theme: PillPrimaryTheme },
  render: renderStates,
};

export const PrimarySmallStates: Story = {
  tags: ['!dev'],
  args: { theme: PillPrimarySmallTheme },
  render: renderStates,
};
