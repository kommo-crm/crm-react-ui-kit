type InlineTabsListThemeKey =
  | '--crm-ui-kit-inline-tabs-list-background-color'
  | '--crm-ui-kit-inline-tabs-list-height'
  | '--crm-ui-kit-inline-tabs-list-slider-height'
  | '--crm-ui-kit-inline-tabs-list-slider-background-color';

export type InlineTabsListThemeType = {
  [K in InlineTabsListThemeKey]: string;
};

export const InlineTabsListPrimaryTheme: InlineTabsListThemeType = {
  '--crm-ui-kit-inline-tabs-list-background-color':
    'var(--crm-ui-kit-palette-inline-tabs-primary-background)',
  '--crm-ui-kit-inline-tabs-list-height': '29px',
  '--crm-ui-kit-inline-tabs-list-slider-height': '3px',
  '--crm-ui-kit-inline-tabs-list-slider-background-color':
    'var(--crm-ui-kit-palette-background-primary)',
};

export const InlineTabsListSecondaryTheme: InlineTabsListThemeType = {
  '--crm-ui-kit-inline-tabs-list-background-color':
    'var(--crm-ui-kit-palette-background-default)',
  '--crm-ui-kit-inline-tabs-list-height': '29px',
  '--crm-ui-kit-inline-tabs-list-slider-height': '3px',
  '--crm-ui-kit-inline-tabs-list-slider-background-color':
    'var(--crm-ui-kit-palette-inline-tabs-secondary-slider-color)',
};
