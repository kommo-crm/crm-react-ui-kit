type PaywallModalFooterActionsThemeKey =
  | '--crm-ui-kit-paywall-modal-footer-actions-spacing'
  | '--crm-ui-kit-paywall-modal-footer-actions-justify-content'
  | '--crm-ui-kit-paywall-modal-footer-actions-display'
  | '--crm-ui-kit-paywall-modal-footer-actions-flex-wrap'
  | '--crm-ui-kit-paywall-modal-footer-actions-align-items'
  | '--crm-ui-kit-paywall-modal-footer-actions-item-margin-left';

export type PaywallModalFooterActionsThemeType = {
  [K in PaywallModalFooterActionsThemeKey]: string;
};

export const PaywallModalFooterActionsTheme: PaywallModalFooterActionsThemeType =
  {
    '--crm-ui-kit-paywall-modal-footer-actions-spacing': '8px',
    '--crm-ui-kit-paywall-modal-footer-actions-justify-content': 'flex-start',
    '--crm-ui-kit-paywall-modal-footer-actions-display': 'flex',
    '--crm-ui-kit-paywall-modal-footer-actions-flex-wrap': 'wrap',
    '--crm-ui-kit-paywall-modal-footer-actions-align-items': 'center',
    '--crm-ui-kit-paywall-modal-footer-actions-item-margin-left': '0',
  };
