import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';

import { CanvasCentered } from '@storybook-utils/constants';
import { LabelWrapper } from '@storybook-utils/components';

import { i18n } from '@i18n';

import {
  Pill,
  PillSmallTheme,
  PillTheme,
  type PillProps,
  type PillThemeType,
} from '..';

const VipTagTheme: PillThemeType = {
  ...PillSmallTheme,
  '--crm-ui-kit-pill-border-color': '#10599D',
  '--crm-ui-kit-pill-overlay-color': '#10599D4D',
};

const PartnerTagTheme: PillThemeType = {
  ...PillSmallTheme,
  '--crm-ui-kit-pill-border-color': '#6A0F49',
  '--crm-ui-kit-pill-overlay-color': '#6A0F494D',
};

const themeMap = {
  PillTheme,
  PillSmallTheme,
};

const USAGE = `
import { Pill, PillSmallTheme } from '@kommo-crm/crm-react-ui-kit/Pill';

const tagThemes = new Map();

/**
 * Creates the theme of a tag color once. A color from data is checked
 * first: theme values go into a style element as is.
 */
const getTagTheme = (color) => {
  if (!/^[\\da-f]{6}$/i.test(color)) {
    return PillSmallTheme;
  }

  if (!tagThemes.has(color)) {
    tagThemes.set(color, {
      ...PillSmallTheme,
      '--crm-ui-kit-pill-border-color': \`#\${color}\`,
      '--crm-ui-kit-pill-overlay-color': \`#\${color}4D\`,
    });
  }

  return tagThemes.get(color);
};

function App() {
  return <Pill theme={getTagTheme('10599D')}>${i18n.t('VIP')}</Pill>;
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
    children: { control: 'text' },
  },
  args: {
    theme: PillTheme,
    children: i18n.t('Value'),
    isInvalid: false,
    isDisabled: false,
  },
} satisfies Meta<typeof Pill>;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * Renders the same pill as the usage example in the docs.
 */
export const Default: Story = {
  args: { theme: VipTagTheme, children: i18n.t('VIP') },
};

/**
 * One element of a page has focus at a time: the story focuses the pill of
 * the first row, the one of the second row gets focus on a click.
 */
export const States: Story = {
  parameters: { controls: { exclude: /^(theme|is.*)$/ } },
  render: (props) => (
    <div style={COLUMN_STYLE}>
      {renderStates({ ...props, theme: PillTheme })}
      {renderStates({ ...props, theme: PillSmallTheme })}
    </div>
  ),
  play: ({ canvasElement }) => {
    canvasElement.querySelector<HTMLElement>('[tabindex="-1"]')?.focus();
  },
};

export const TagColors: Story = {
  parameters: { controls: { exclude: /^(theme|children)$/ } },
  render: (props) => (
    <div style={ROW_STYLE}>
      <Pill {...props} theme={VipTagTheme}>
        {i18n.t('VIP')}
      </Pill>
      <Pill {...props} theme={PartnerTagTheme}>
        {i18n.t('Partner')}
      </Pill>
      <Pill {...props} theme={PillSmallTheme}>
        {i18n.t('Lead')}
      </Pill>
    </div>
  ),
};

export const Ellipsis: Story = {
  parameters: { controls: { exclude: /^theme$/ } },
  args: { children: i18n.t('Long text that will be truncated.') },
  render: (props) => (
    <div style={COLUMN_STYLE}>
      <div style={NARROW_PARENT_STYLE}>
        <Pill {...props} theme={PillSmallTheme} />
      </div>
      <div style={NARROW_PARENT_STYLE}>
        <Pill {...props} theme={PillTheme} />
      </div>
    </div>
  ),
};

export const PillThemeStory: Story = {
  tags: ['!dev'],
  args: { theme: PillTheme },
  render: renderStates,
};

export const PillSmallThemeStory: Story = {
  tags: ['!dev'],
  args: { theme: PillSmallTheme },
  render: renderStates,
};
