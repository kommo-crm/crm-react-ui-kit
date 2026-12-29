type SideModalFooterActionsThemeKey =
  | '--crm-ui-kit-side-modal-footer-actions-spacing'
  | '--crm-ui-kit-side-modal-footer-actions-justify-content'
  | '--crm-ui-kit-side-modal-footer-actions-display'
  | '--crm-ui-kit-side-modal-footer-actions-flex-wrap'
  | '--crm-ui-kit-side-modal-footer-actions-align-items'
  | '--crm-ui-kit-side-modal-footer-actions-item-margin-left';

export type SideModalFooterActionsThemeType = {
  [K in SideModalFooterActionsThemeKey]: string;
};

export const SideModalFooterActionsTheme: SideModalFooterActionsThemeType = {
  '--crm-ui-kit-side-modal-footer-actions-spacing': '8px',
  '--crm-ui-kit-side-modal-footer-actions-justify-content': 'flex-start',
  '--crm-ui-kit-side-modal-footer-actions-display': 'flex',
  '--crm-ui-kit-side-modal-footer-actions-flex-wrap': 'wrap',
  '--crm-ui-kit-side-modal-footer-actions-align-items': 'center',
  '--crm-ui-kit-side-modal-footer-actions-item-margin-left': '0',
};
