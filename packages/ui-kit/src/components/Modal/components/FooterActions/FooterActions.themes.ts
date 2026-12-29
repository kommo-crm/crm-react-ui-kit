type ModalFooterActionsThemeKey =
  | '--crm-ui-kit-modal-footer-actions-spacing'
  | '--crm-ui-kit-modal-footer-actions-justify-content'
  | '--crm-ui-kit-modal-footer-actions-display'
  | '--crm-ui-kit-modal-footer-actions-flex-wrap'
  | '--crm-ui-kit-modal-footer-actions-align-items'
  | '--crm-ui-kit-modal-footer-actions-item-margin-left';

export type ModalFooterActionsThemeType = {
  [K in ModalFooterActionsThemeKey]: string;
};

export const ModalFooterActionsTheme: ModalFooterActionsThemeType = {
  '--crm-ui-kit-modal-footer-actions-spacing': '8px',
  '--crm-ui-kit-modal-footer-actions-justify-content': 'flex-start',
  '--crm-ui-kit-modal-footer-actions-display': 'flex',
  '--crm-ui-kit-modal-footer-actions-flex-wrap': 'wrap',
  '--crm-ui-kit-modal-footer-actions-align-items': 'center',
  '--crm-ui-kit-modal-footer-actions-item-margin-left': '0',
};
