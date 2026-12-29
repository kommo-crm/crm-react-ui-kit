type SideModalHeaderActionsThemeKey =
  | '--crm-ui-kit-side-modal-header-actions-margin'
  | '--crm-ui-kit-side-modal-header-actions-spacing'
  | '--crm-ui-kit-side-modal-header-actions-display'
  | '--crm-ui-kit-side-modal-header-actions-flex-wrap'
  | '--crm-ui-kit-side-modal-header-actions-align-items'
  | '--crm-ui-kit-side-modal-header-actions-item-margin-left'
  | '--crm-ui-kit-side-modal-header-actions-grid-column';

export type SideModalHeaderActionsThemeType = {
  [K in SideModalHeaderActionsThemeKey]: string;
};

export const SideModalHeaderActionsTheme: SideModalHeaderActionsThemeType = {
  '--crm-ui-kit-side-modal-header-actions-margin': '0 0 22px 16px',
  '--crm-ui-kit-side-modal-header-actions-spacing': '8px',
  '--crm-ui-kit-side-modal-header-actions-display': 'flex',
  '--crm-ui-kit-side-modal-header-actions-flex-wrap': 'wrap',
  '--crm-ui-kit-side-modal-header-actions-align-items': 'center',
  '--crm-ui-kit-side-modal-header-actions-item-margin-left': '0',
  '--crm-ui-kit-side-modal-header-actions-grid-column': '2',
};
