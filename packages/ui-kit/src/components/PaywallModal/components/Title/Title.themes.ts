type PaywallModalTitleThemeKey =
  | '--crm-ui-kit-paywall-modal-title-margin'
  | '--crm-ui-kit-paywall-modal-title-font'
  | '--crm-ui-kit-paywall-modal-title-font-size'
  | '--crm-ui-kit-paywall-modal-title-line-height'
  | '--crm-ui-kit-paywall-modal-title-font-weight'
  | '--crm-ui-kit-paywall-modal-title-color'
  | '--crm-ui-kit-paywall-modal-title-text-align';

export type PaywallModalTitleThemeType = {
  [K in PaywallModalTitleThemeKey]: string;
};

export const PaywallModalTitleTheme: PaywallModalTitleThemeType = {
  '--crm-ui-kit-paywall-modal-title-margin': '0',
  '--crm-ui-kit-paywall-modal-title-font': '"PT Sans", Arial, sans-serif',
  '--crm-ui-kit-paywall-modal-title-font-size': '24px',
  '--crm-ui-kit-paywall-modal-title-line-height': '31px',
  '--crm-ui-kit-paywall-modal-title-font-weight': '700',
  '--crm-ui-kit-paywall-modal-title-color':
    'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-paywall-modal-title-text-align': 'start',
};
