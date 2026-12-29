type PaywallModalHeaderTitleThemeKey =
  | '--crm-ui-kit-paywall-modal-header-title-margin'
  | '--crm-ui-kit-paywall-modal-header-title-font'
  | '--crm-ui-kit-paywall-modal-header-title-font-size'
  | '--crm-ui-kit-paywall-modal-header-title-line-height'
  | '--crm-ui-kit-paywall-modal-header-title-font-weight'
  | '--crm-ui-kit-paywall-modal-header-title-color'
  | '--crm-ui-kit-paywall-modal-header-title-text-align';

export type PaywallModalHeaderTitleThemeType = {
  [K in PaywallModalHeaderTitleThemeKey]: string;
};

export const PaywallModalHeaderTitleTheme: PaywallModalHeaderTitleThemeType = {
  '--crm-ui-kit-paywall-modal-header-title-margin': '0',
  '--crm-ui-kit-paywall-modal-header-title-font':
    '"PT Sans", Arial, sans-serif',
  '--crm-ui-kit-paywall-modal-header-title-font-size': '24px',
  '--crm-ui-kit-paywall-modal-header-title-line-height': '31px',
  '--crm-ui-kit-paywall-modal-header-title-font-weight': '700',
  '--crm-ui-kit-paywall-modal-header-title-color':
    'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-paywall-modal-header-title-text-align': 'start',
};
