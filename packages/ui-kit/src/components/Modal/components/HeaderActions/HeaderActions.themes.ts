type ModalHeaderActionsThemeKey =
  | '--crm-ui-kit-modal-header-actions-spacing'
  | '--crm-ui-kit-modal-header-actions-margin'
  | '--crm-ui-kit-modal-header-actions-display'
  | '--crm-ui-kit-modal-header-actions-flex-wrap'
  | '--crm-ui-kit-modal-header-actions-align-items'
  | '--crm-ui-kit-modal-header-actions-item-margin-left';

export type ModalHeaderActionsThemeType = {
  [K in ModalHeaderActionsThemeKey]: string;
};

export const ModalHeaderActionsTheme: ModalHeaderActionsThemeType = {
  '--crm-ui-kit-modal-header-actions-spacing': '8px',
  /**
   * On the right in a header without a title as well.
   */
  '--crm-ui-kit-modal-header-actions-margin': '0 0 0 auto',
  '--crm-ui-kit-modal-header-actions-display': 'flex',
  '--crm-ui-kit-modal-header-actions-flex-wrap': 'wrap',
  '--crm-ui-kit-modal-header-actions-align-items': 'center',
  '--crm-ui-kit-modal-header-actions-item-margin-left': '0',
};
