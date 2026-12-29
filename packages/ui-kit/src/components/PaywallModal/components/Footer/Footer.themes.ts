type PaywallModalFooterThemeKey =
  | '--crm-ui-kit-paywall-modal-footer-background'
  | '--crm-ui-kit-paywall-modal-footer-border-width'
  | '--crm-ui-kit-paywall-modal-footer-border-style'
  | '--crm-ui-kit-paywall-modal-footer-border-color'
  | '--crm-ui-kit-paywall-modal-footer-border-radius'
  | '--crm-ui-kit-paywall-modal-footer-padding'
  | '--crm-ui-kit-paywall-modal-footer-margin';

export type PaywallModalFooterThemeType = {
  [K in PaywallModalFooterThemeKey]: string;
};

export const PaywallModalFooterTheme: PaywallModalFooterThemeType = {
  '--crm-ui-kit-paywall-modal-footer-background': 'transparent',
  '--crm-ui-kit-paywall-modal-footer-border-width': '0',
  '--crm-ui-kit-paywall-modal-footer-border-style': 'solid',
  '--crm-ui-kit-paywall-modal-footer-border-color': 'transparent',
  '--crm-ui-kit-paywall-modal-footer-border-radius': '0',
  '--crm-ui-kit-paywall-modal-footer-padding': '24px 0 0',
  /**
   * In a window with a minimum height the buttons stay at the bottom.
   */
  '--crm-ui-kit-paywall-modal-footer-margin': 'auto 0 0',
};
