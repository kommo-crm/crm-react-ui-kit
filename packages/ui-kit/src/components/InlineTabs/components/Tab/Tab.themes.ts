type InlineTabsTabThemeKey =
  | '--crm-ui-kit-inline-tabs-tab-color'
  | '--crm-ui-kit-inline-tabs-tab-hover-color'
  | '--crm-ui-kit-inline-tabs-tab-selected-color'
  | '--crm-ui-kit-inline-tabs-tab-focus-visible-outline-color'
  | '--crm-ui-kit-inline-tabs-tab-focus-visible-outline-width'
  | '--crm-ui-kit-inline-tabs-tab-focus-visible-outline-style'
  | '--crm-ui-kit-inline-tabs-tab-focus-visible-outline-offset'
  | '--crm-ui-kit-inline-tabs-tab-padding'
  | '--crm-ui-kit-inline-tabs-tab-font-size'
  | '--crm-ui-kit-inline-tabs-tab-font-weight'
  | '--crm-ui-kit-inline-tabs-tab-line-height'
  | '--crm-ui-kit-inline-tabs-tab-counter-spacing'
  | '--crm-ui-kit-inline-tabs-tab-menu-padding'
  | '--crm-ui-kit-inline-tabs-tab-menu-selected-color';

export type InlineTabsTabThemeType = {
  [K in InlineTabsTabThemeKey]: string;
};

export const InlineTabsTabPrimaryTheme: InlineTabsTabThemeType = {
  '--crm-ui-kit-inline-tabs-tab-color':
    'var(--crm-ui-kit-palette-inline-tabs-text-color)',
  '--crm-ui-kit-inline-tabs-tab-hover-color':
    'var(--crm-ui-kit-palette-inline-tabs-primary-hover-color)',
  '--crm-ui-kit-inline-tabs-tab-selected-color':
    'var(--crm-ui-kit-palette-inline-tabs-primary-selected-color)',
  '--crm-ui-kit-inline-tabs-tab-focus-visible-outline-color':
    'var(--crm-ui-kit-palette-focus-visible-color)',
  '--crm-ui-kit-inline-tabs-tab-focus-visible-outline-width':
    'var(--crm-ui-kit-palette-focus-visible-outline-width)',
  '--crm-ui-kit-inline-tabs-tab-focus-visible-outline-style':
    'var(--crm-ui-kit-palette-focus-visible-outline-style)',
  '--crm-ui-kit-inline-tabs-tab-focus-visible-outline-offset':
    'calc(-1 * var(--crm-ui-kit-palette-focus-visible-outline-width))',
  '--crm-ui-kit-inline-tabs-tab-padding': '0 8px 8px',
  '--crm-ui-kit-inline-tabs-tab-font-size': 'var(--crm-ui-kit-base-font-size)',
  '--crm-ui-kit-inline-tabs-tab-font-weight': '700',
  '--crm-ui-kit-inline-tabs-tab-line-height': '20px',
  '--crm-ui-kit-inline-tabs-tab-counter-spacing': '4px',
  '--crm-ui-kit-inline-tabs-tab-menu-padding': '0 15px',
  '--crm-ui-kit-inline-tabs-tab-menu-selected-color':
    'var(--crm-ui-kit-palette-inline-tabs-primary-selected-color)',
};

export const InlineTabsTabSecondaryTheme: InlineTabsTabThemeType = {
  '--crm-ui-kit-inline-tabs-tab-color':
    'var(--crm-ui-kit-palette-inline-tabs-text-color)',
  '--crm-ui-kit-inline-tabs-tab-hover-color':
    'var(--crm-ui-kit-palette-inline-tabs-secondary-hover-color)',
  '--crm-ui-kit-inline-tabs-tab-selected-color':
    'var(--crm-ui-kit-palette-inline-tabs-secondary-selected-color)',
  '--crm-ui-kit-inline-tabs-tab-focus-visible-outline-color':
    'var(--crm-ui-kit-palette-focus-visible-color)',
  '--crm-ui-kit-inline-tabs-tab-focus-visible-outline-width':
    'var(--crm-ui-kit-palette-focus-visible-outline-width)',
  '--crm-ui-kit-inline-tabs-tab-focus-visible-outline-style':
    'var(--crm-ui-kit-palette-focus-visible-outline-style)',
  '--crm-ui-kit-inline-tabs-tab-focus-visible-outline-offset':
    'calc(-1 * var(--crm-ui-kit-palette-focus-visible-outline-width))',
  '--crm-ui-kit-inline-tabs-tab-padding': '0 8px 8px',
  '--crm-ui-kit-inline-tabs-tab-font-size': 'var(--crm-ui-kit-base-font-size)',
  '--crm-ui-kit-inline-tabs-tab-font-weight': '700',
  '--crm-ui-kit-inline-tabs-tab-line-height': '20px',
  '--crm-ui-kit-inline-tabs-tab-counter-spacing': '4px',
  '--crm-ui-kit-inline-tabs-tab-menu-padding': '0 15px',
  '--crm-ui-kit-inline-tabs-tab-menu-selected-color':
    'var(--crm-ui-kit-palette-inline-tabs-secondary-menu-selected-color)',
};
