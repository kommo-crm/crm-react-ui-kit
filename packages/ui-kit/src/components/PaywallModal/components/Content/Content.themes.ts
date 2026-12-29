type PaywallModalContentThemeKey =
  | '--crm-ui-kit-paywall-modal-content-spacing'
  | '--crm-ui-kit-paywall-modal-content-text-align'
  | '--crm-ui-kit-paywall-modal-content-background'
  | '--crm-ui-kit-paywall-modal-content-border-width'
  | '--crm-ui-kit-paywall-modal-content-border-style'
  | '--crm-ui-kit-paywall-modal-content-border-color'
  | '--crm-ui-kit-paywall-modal-content-border-radius'
  | '--crm-ui-kit-paywall-modal-content-padding';

export type PaywallModalContentThemeType = {
  [K in PaywallModalContentThemeKey]: string;
};

export const PaywallModalContentTheme: PaywallModalContentThemeType = {
  '--crm-ui-kit-paywall-modal-content-spacing': '24px',
  '--crm-ui-kit-paywall-modal-content-text-align': 'start',
  '--crm-ui-kit-paywall-modal-content-background': 'transparent',
  '--crm-ui-kit-paywall-modal-content-border-width': '0',
  '--crm-ui-kit-paywall-modal-content-border-style': 'solid',
  '--crm-ui-kit-paywall-modal-content-border-color': 'transparent',
  '--crm-ui-kit-paywall-modal-content-border-radius': '0',
  '--crm-ui-kit-paywall-modal-content-padding': '0',
};
