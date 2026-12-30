import React, { useState } from 'react';

import {
  ComponentPlayground,
  ComponentPlaygroundProps,
} from '@ui-kit/tests/e2e/ComponentPlayground';
import SettingsIcon from '@ui-kit/icons/settings.svg';

import { BaseModal, BaseModalDialogTheme } from '@ui-kit/components/BaseModal';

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
} from '..';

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

/**
 * Fixed panel widths keep the overflow split deterministic across browsers.
 */
const PANEL_WIDTH = {
  WIDE: 320,
  OVERFLOW: 170,
  COUNTERS: 260,
  TRUNCATED: 140,
} as const;

export interface InlineTabsTestProps {
  /**
   * Which layout is rendered.
   */
  scenario:
    | 'default'
    | 'selected'
    | 'hover'
    | 'overflow'
    | 'overflowSelected'
    | 'menuOpen'
    | 'truncated'
    | 'counters';
}

const InlineTabsScenario = ({
  scenario,
  theme,
}: InlineTabsTestProps & { theme: ThemeName }) => {
  const themes = THEMES[theme];
  const isCounters = scenario === 'counters';
  const isTruncated = scenario === 'truncated';

  const width = {
    default: PANEL_WIDTH.WIDE,
    selected: PANEL_WIDTH.WIDE,
    hover: PANEL_WIDTH.WIDE,
    overflow: PANEL_WIDTH.OVERFLOW,
    overflowSelected: PANEL_WIDTH.OVERFLOW,
    menuOpen: PANEL_WIDTH.OVERFLOW,
    truncated: PANEL_WIDTH.TRUNCATED,
    counters: PANEL_WIDTH.COUNTERS,
  }[scenario];

  const defaultValue = {
    default: 'main',
    selected: 'products',
    hover: 'main',
    overflow: 'main',
    overflowSelected: 'reports',
    menuOpen: 'reports',
    truncated: 'main',
    counters: 'main',
  }[scenario];

  /**
   * The open menu is rendered in a portal, so the container has to reserve
   * room for it to land inside the screenshot.
   */
  return (
    <div
      style={{
        width,
        minHeight: scenario === 'menuOpen' ? 200 : undefined,
      }}
    >
      <InlineTabs.Root defaultValue={defaultValue}>
        <InlineTabs.List theme={themes.list}>
          <InlineTabs.Tab theme={themes.tab} value="main">
            <InlineTabs.TabLabel theme={InlineTabsTabLabelTheme}>
              {isTruncated ? 'Main information' : 'Main'}
            </InlineTabs.TabLabel>
          </InlineTabs.Tab>
          <InlineTabs.Tab
            theme={themes.tab}
            value="products"
            counter={isCounters ? 12 : undefined}
          >
            <InlineTabs.TabLabel theme={InlineTabsTabLabelTheme}>
              Products
            </InlineTabs.TabLabel>
          </InlineTabs.Tab>
          <InlineTabs.Tab
            theme={themes.tab}
            value="media"
            counter={isCounters ? 120 : undefined}
          >
            <InlineTabs.TabLabel theme={InlineTabsTabLabelTheme}>
              Media
            </InlineTabs.TabLabel>
          </InlineTabs.Tab>
          <InlineTabs.Tab
            theme={themes.tab}
            value="reports"
            counter={isCounters ? 3 : undefined}
          >
            <InlineTabs.TabMenuIcon theme={InlineTabsTabMenuIconTheme}>
              <SettingsIcon />
            </InlineTabs.TabMenuIcon>
            <InlineTabs.TabLabel theme={InlineTabsTabLabelTheme}>
              Reports
            </InlineTabs.TabLabel>
          </InlineTabs.Tab>
          <InlineTabs.OverflowButton
            theme={themes.overflowButton}
            aria-label="More tabs"
          />
        </InlineTabs.List>
      </InlineTabs.Root>
    </div>
  );
};

export const InlineTabsPrimaryPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<InlineTabsTestProps>) => (
  <ComponentPlayground<InlineTabsTestProps>
    appearance={appearance}
    props={props}
  >
    {(p) => <InlineTabsScenario {...p} theme="Primary" />}
  </ComponentPlayground>
);

export const InlineTabsSecondaryPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<InlineTabsTestProps>) => (
  <ComponentPlayground<InlineTabsTestProps>
    appearance={appearance}
    props={props}
  >
    {(p) => <InlineTabsScenario {...p} theme="Secondary" />}
  </ComponentPlayground>
);

export interface InlineTabsFocusTestProps {
  /**
   * Values of the tabs in display order; each value is the tab label too.
   */
  tabs: string[];
}

export const InlineTabsFocusPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<InlineTabsFocusTestProps>) => (
  <ComponentPlayground<InlineTabsFocusTestProps>
    appearance={appearance}
    props={props}
  >
    {(p) => (
      <div style={{ width: PANEL_WIDTH.WIDE }}>
        <InlineTabs.Root defaultValue={p.tabs[0]}>
          <InlineTabs.List theme={InlineTabsListPrimaryTheme}>
            {p.tabs.map((tab) => (
              <InlineTabs.Tab
                key={tab}
                theme={InlineTabsTabPrimaryTheme}
                value={tab}
              >
                <InlineTabs.TabLabel theme={InlineTabsTabLabelTheme}>
                  {tab}
                </InlineTabs.TabLabel>
              </InlineTabs.Tab>
            ))}
            <InlineTabs.OverflowButton
              theme={InlineTabsOverflowButtonPrimaryTheme}
              aria-label="More tabs"
            />
          </InlineTabs.List>
        </InlineTabs.Root>
      </div>
    )}
  </ComponentPlayground>
);

export interface InlineTabsStatesTestProps {
  theme: ThemeName;
  /**
   * Width of the list, px. The four tabs need about 260.
   */
  width: number;
  value: 'main' | 'products' | 'media' | 'reports';
  /**
   * The parent ignores the selection, so the selected tab stays the same.
   */
  isFixed?: boolean;
  /**
   * Puts a class with its own color on every tab.
   */
  hasOwnColor?: boolean;
  /**
   * Renders the tabs in a modal window.
   */
  isInModal?: boolean;
  /**
   * Leaves room for the open menu in the screenshot.
   */
  height?: number;
  /**
   * Layout of the parent of the tabs. In a flex row the root gets `flex: 1`.
   */
  parentDisplay?: 'flex' | 'grid';
}

const STATES_TABS = [
  { value: 'main', label: 'Main' },
  { value: 'products', label: 'Products' },
  { value: 'media', label: 'Media' },
  { value: 'reports', label: 'Reports' },
];

const InlineTabsStates = ({
  theme,
  width,
  value: initialValue,
  isFixed,
  hasOwnColor,
  isInModal,
  height,
  parentDisplay,
}: InlineTabsStatesTestProps) => {
  const themes = THEMES[theme];

  const [value, setValue] = useState<string>(initialValue);
  const [clickCount, setClickCount] = useState(0);

  const handleChange = (nextValue: string) => {
    if (!isFixed) {
      setValue(nextValue);
    }
  };

  const tabs = (
    <div
      data-testid="parent"
      style={{
        width,
        height,
        display: parentDisplay,
        gridTemplateColumns: parentDisplay === 'grid' ? '1fr' : undefined,
      }}
    >
      {hasOwnColor && <style>{'.own-color { color: rgb(1, 2, 3); }'}</style>}

      <InlineTabs.Root
        value={value}
        onChange={handleChange}
        style={parentDisplay === 'flex' ? { flex: 1 } : undefined}
      >
        <InlineTabs.List theme={themes.list} aria-label="Sections">
          {STATES_TABS.map((tab) => (
            <InlineTabs.Tab
              key={tab.value}
              theme={themes.tab}
              value={tab.value}
              className={hasOwnColor ? 'own-color' : undefined}
            >
              <InlineTabs.TabLabel theme={InlineTabsTabLabelTheme}>
                {tab.label}
              </InlineTabs.TabLabel>
            </InlineTabs.Tab>
          ))}
          <InlineTabs.OverflowButton
            theme={themes.overflowButton}
            aria-label="More tabs"
            data-click-count={clickCount}
            onClick={() => setClickCount((count) => count + 1)}
          />
        </InlineTabs.List>
      </InlineTabs.Root>
    </div>
  );

  if (!isInModal) {
    return tabs;
  }

  return (
    <BaseModal.Root isDefaultOpen>
      <BaseModal.Dialog theme={BaseModalDialogTheme} aria-label="Window">
        {tabs}
      </BaseModal.Dialog>
    </BaseModal.Root>
  );
};

export const InlineTabsStatesPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<InlineTabsStatesTestProps>) => (
  <ComponentPlayground<InlineTabsStatesTestProps>
    appearance={appearance}
    props={props}
  >
    {(p) => <InlineTabsStates {...p} />}
  </ComponentPlayground>
);
