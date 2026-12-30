import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { action } from '@storybook/addon-actions';
import { useArgs } from '@storybook/preview-api';

import { CanvasCentered } from '@storybook-utils/constants';

import { i18n } from '@i18n';

import { Text, TextPrimaryTheme } from '@ui-kit/components/Text';
import SettingsIcon from '@ui-kit/icons/settings.svg';

import {
  InlineTabs,
  InlineTabsListPrimaryTheme,
  InlineTabsListSecondaryTheme,
  InlineTabsOverflowButtonPrimaryTheme,
  InlineTabsOverflowButtonSecondaryTheme,
  InlineTabsTabLabelTheme,
  InlineTabsTabMenuIconTheme,
  InlineTabsTabPrimaryTheme,
  InlineTabsTabSecondaryTheme,
  type InlineTabsProps,
} from '..';

/**
 * Themes of the parts that have a primary and a secondary look.
 */
const THEMES = {
  Primary: {
    list: InlineTabsListPrimaryTheme,
    tab: InlineTabsTabPrimaryTheme,
    overflowButton: InlineTabsOverflowButtonPrimaryTheme,
  },
  Secondary: {
    list: InlineTabsListSecondaryTheme,
    tab: InlineTabsTabSecondaryTheme,
    overflowButton: InlineTabsOverflowButtonSecondaryTheme,
  },
};

type ThemeName = keyof typeof THEMES;

const USAGE = `
import { useState } from 'react';
import {
  InlineTabs,
  InlineTabsListPrimaryTheme,
  InlineTabsOverflowButtonPrimaryTheme,
  InlineTabsTabLabelTheme,
  InlineTabsTabMenuIconTheme,
  InlineTabsTabPrimaryTheme,
} from '@kommo-crm/crm-react-ui-kit/InlineTabs';
import { Text, TextPrimaryTheme } from '@kommo-crm/crm-react-ui-kit/Text';

function CardTabs({ counts }) {
  const [tab, setTab] = useState('general');

  return (
    <InlineTabs.Root value={tab} onChange={setTab}>
      <InlineTabs.List
        theme={InlineTabsListPrimaryTheme}
        aria-label="${i18n.t('Sections')}"
      >
        <InlineTabs.Tab
          theme={InlineTabsTabPrimaryTheme}
          value="general"
          counter={counts.general}
        >
          <InlineTabs.TabLabel theme={InlineTabsTabLabelTheme}>
            ${i18n.t('General')}
          </InlineTabs.TabLabel>
        </InlineTabs.Tab>
        <InlineTabs.Tab
          theme={InlineTabsTabPrimaryTheme}
          value="team"
          counter={counts.team}
        >
          <InlineTabs.TabLabel theme={InlineTabsTabLabelTheme}>
            ${i18n.t('Team')}
          </InlineTabs.TabLabel>
        </InlineTabs.Tab>
        <InlineTabs.Tab
          theme={InlineTabsTabPrimaryTheme}
          value="automation"
          counter={counts.automation}
        >
          <InlineTabs.TabLabel theme={InlineTabsTabLabelTheme}>
            ${i18n.t('Automation')}
          </InlineTabs.TabLabel>
        </InlineTabs.Tab>
        <InlineTabs.Tab theme={InlineTabsTabPrimaryTheme} value="settings">
          <InlineTabs.TabMenuIcon theme={InlineTabsTabMenuIconTheme}>
            <SettingsIcon />
          </InlineTabs.TabMenuIcon>
          <InlineTabs.TabLabel theme={InlineTabsTabLabelTheme}>
            ${i18n.t('Settings')}
          </InlineTabs.TabLabel>
        </InlineTabs.Tab>

        <InlineTabs.OverflowButton
          theme={InlineTabsOverflowButtonPrimaryTheme}
          aria-label="${i18n.t('More tabs')}"
        />
      </InlineTabs.List>

      <InlineTabs.Content value="general" style={{ paddingTop: '16px' }}>
        <Text theme={TextPrimaryTheme} size="l">
          ${i18n.t('Tabs general content')}
        </Text>
      </InlineTabs.Content>

      <InlineTabs.Content value="team" style={{ paddingTop: '16px' }}>
        <Text theme={TextPrimaryTheme} size="l">
          ${i18n.t('Tabs team content')}
        </Text>
      </InlineTabs.Content>

      <InlineTabs.Content value="automation" style={{ paddingTop: '16px' }}>
        <Text theme={TextPrimaryTheme} size="l">
          ${i18n.t('Tabs automation content')}
        </Text>
      </InlineTabs.Content>

      <InlineTabs.Content value="settings" style={{ paddingTop: '16px' }}>
        <Text theme={TextPrimaryTheme} size="l">
          ${i18n.t('Access rights and integrations of the workspace.')}
        </Text>
      </InlineTabs.Content>
    </InlineTabs.Root>
  );
}
`;

/**
 * Content of the stories is a plain text, so every tab is described by its
 * value and the keys of the translated label and content.
 */
const TABS = [
  { value: 'general', label: 'General', content: 'Tabs general content' },
  { value: 'team', label: 'Team', content: 'Tabs team content' },
  {
    value: 'automation',
    label: 'Automation',
    content: 'Tabs automation content',
  },
] as const;

/**
 * Tab with an icon, which is visible only in the overflow menu.
 */
const SETTINGS_TAB = {
  value: 'settings',
  label: 'Settings',
  content: 'Access rights and integrations of the workspace.',
} as const;

const renderContent = ({
  value,
  content,
}: (typeof TABS)[number] | typeof SETTINGS_TAB) => (
  <InlineTabs.Content key={value} value={value} style={{ paddingTop: '16px' }}>
    <Text theme={TextPrimaryTheme} size="l">
      {i18n.t(content)}
    </Text>
  </InlineTabs.Content>
);

/**
 * Every story is resizable, so the overflow menu can be checked in any of
 * them.
 */
const ResizableFrame = ({
  children,
  width = 320,
}: {
  children: React.ReactNode;
  width?: number;
}) => (
  <div
    style={{
      width,
      minWidth: '120px',
      maxWidth: '100%',
      resize: 'horizontal',
      overflow: 'hidden',
      border: '1px dashed currentColor',
    }}
  >
    {children}
  </div>
);

const meta = {
  title: 'Components/InlineTabs',
  parameters: {
    ...CanvasCentered,
    docs: {
      source: { code: USAGE, language: 'jsx' },
    },
  },
  component: InlineTabs,
  argTypes: {
    children: { control: false },
  },
  args: {
    onChange: action('onChange'),
  },
} satisfies Meta<typeof InlineTabs>;

export default meta;

/**
 * Uncontrolled tabs without counters in the themes with the given name. A width
 * smaller than the tabs shows the overflow button.
 */
const renderThemed = (theme: ThemeName, width?: number) => {
  const themes = THEMES[theme];

  const ThemedTabs = (props: InlineTabsProps) => {
    return (
      <ResizableFrame width={width}>
        <InlineTabs.Root {...props} defaultValue="general">
          <InlineTabs.List theme={themes.list} aria-label={i18n.t('Sections')}>
            {TABS.map(({ value, label }) => (
              <InlineTabs.Tab key={value} theme={themes.tab} value={value}>
                <InlineTabs.TabLabel theme={InlineTabsTabLabelTheme}>
                  {i18n.t(label)}
                </InlineTabs.TabLabel>
              </InlineTabs.Tab>
            ))}
            <InlineTabs.Tab theme={themes.tab} value={SETTINGS_TAB.value}>
              <InlineTabs.TabMenuIcon theme={InlineTabsTabMenuIconTheme}>
                <SettingsIcon />
              </InlineTabs.TabMenuIcon>
              <InlineTabs.TabLabel theme={InlineTabsTabLabelTheme}>
                {i18n.t(SETTINGS_TAB.label)}
              </InlineTabs.TabLabel>
            </InlineTabs.Tab>

            <InlineTabs.OverflowButton
              theme={themes.overflowButton}
              aria-label={i18n.t('More tabs')}
            />
          </InlineTabs.List>

          {[...TABS, SETTINGS_TAB].map(renderContent)}
        </InlineTabs.Root>
      </ResizableFrame>
    );
  };

  return ThemedTabs;
};

type Story = StoryObj<typeof meta>;

interface CounterTab {
  /**
   * Label of the tab.
   */
  label: string;
  /**
   * Number in the badge after the label; no badge without it.
   */
  counter?: number;
}

type DefaultArgs = InlineTabsProps & {
  /**
   * Look of the parts that have two themes.
   */
  theme: ThemeName;
  /**
   * Tabs by their values, with labels and counters; edit them to check any
   * label and number.
   */
  tabs: Record<string, CounterTab>;
};

/**
 * Descending counters show every look of the badge: `99+`, two digits and
 * one digit.
 */
const COUNTERS = [150, 42, 7];

export const Default: StoryObj<DefaultArgs> = {
  args: {
    value: 'general',
    theme: 'Primary',
    tabs: Object.fromEntries(
      TABS.map(({ value, label }, index) => [
        value,
        { label: i18n.t(label), counter: COUNTERS[index] },
      ])
    ),
  },
  argTypes: {
    theme: { control: 'select', options: Object.keys(THEMES) },
    tabs: { control: 'object' },
  },
  parameters: {
    docs: {
      controls: { exclude: ['theme', 'tabs'] },
    },
  },
  render: ({ theme, tabs, ...props }) => {
    const [, setArgs] = useArgs();

    const themes = THEMES[theme];

    const handleChange = (nextValue: string) => {
      props.onChange?.(nextValue);
      setArgs({ value: nextValue });
    };

    return (
      <ResizableFrame>
        <InlineTabs.Root {...props} onChange={handleChange}>
          <InlineTabs.List theme={themes.list} aria-label={i18n.t('Sections')}>
            {Object.entries(tabs).map(([value, { label, counter }]) => (
              <InlineTabs.Tab
                key={value}
                theme={themes.tab}
                value={value}
                counter={counter}
              >
                <InlineTabs.TabLabel theme={InlineTabsTabLabelTheme}>
                  {label}
                </InlineTabs.TabLabel>
              </InlineTabs.Tab>
            ))}
            <InlineTabs.Tab theme={themes.tab} value={SETTINGS_TAB.value}>
              <InlineTabs.TabMenuIcon theme={InlineTabsTabMenuIconTheme}>
                <SettingsIcon />
              </InlineTabs.TabMenuIcon>
              <InlineTabs.TabLabel theme={InlineTabsTabLabelTheme}>
                {i18n.t(SETTINGS_TAB.label)}
              </InlineTabs.TabLabel>
            </InlineTabs.Tab>

            <InlineTabs.OverflowButton
              theme={themes.overflowButton}
              aria-label={i18n.t('More tabs')}
            />
          </InlineTabs.List>

          {[...TABS, SETTINGS_TAB].map(renderContent)}
        </InlineTabs.Root>
      </ResizableFrame>
    );
  },
};

export const InlineTabsPrimary: Story = {
  tags: ['!dev'],
  render: renderThemed('Primary'),
};

export const InlineTabsSecondary: Story = {
  tags: ['!dev'],
  render: renderThemed('Secondary'),
};

/**
 * Width that leaves only the first tab next to the overflow button.
 */
const NARROW_WIDTH = 120;

export const InlineTabsOverflowPrimary: Story = {
  tags: ['!dev'],
  render: renderThemed('Primary', NARROW_WIDTH),
};

export const InlineTabsOverflowSecondary: Story = {
  tags: ['!dev'],
  render: renderThemed('Secondary', NARROW_WIDTH),
};
