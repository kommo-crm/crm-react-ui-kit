type InlineTabsTabMenuIconThemeKey =
  | '--crm-ui-kit-inline-tabs-tab-menu-icon-size'
  | '--crm-ui-kit-inline-tabs-tab-menu-icon-spacing';

export type InlineTabsTabMenuIconThemeType = {
  [K in InlineTabsTabMenuIconThemeKey]: string;
};

export const InlineTabsTabMenuIconTheme: InlineTabsTabMenuIconThemeType = {
  '--crm-ui-kit-inline-tabs-tab-menu-icon-size': '20px',
  '--crm-ui-kit-inline-tabs-tab-menu-icon-spacing': '8px',
};
