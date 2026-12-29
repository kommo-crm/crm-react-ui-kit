type PaywallModalDescriptionThemeKey =
  | '--crm-ui-kit-paywall-modal-description-spacing'
  | '--crm-ui-kit-paywall-modal-description-font'
  | '--crm-ui-kit-paywall-modal-description-font-size'
  | '--crm-ui-kit-paywall-modal-description-line-height'
  | '--crm-ui-kit-paywall-modal-description-font-weight'
  | '--crm-ui-kit-paywall-modal-description-color'
  | '--crm-ui-kit-paywall-modal-description-text-align';

export type PaywallModalDescriptionThemeType = {
  [K in PaywallModalDescriptionThemeKey]: string;
};

export const PaywallModalDescriptionTheme: PaywallModalDescriptionThemeType = {
  '--crm-ui-kit-paywall-modal-description-spacing': '8px',
  '--crm-ui-kit-paywall-modal-description-font': '"PT Sans", Arial, sans-serif',
  '--crm-ui-kit-paywall-modal-description-font-size': '15px',
  '--crm-ui-kit-paywall-modal-description-line-height': '20px',
  '--crm-ui-kit-paywall-modal-description-font-weight': '400',
  '--crm-ui-kit-paywall-modal-description-color':
    'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-paywall-modal-description-text-align': 'start',
};
