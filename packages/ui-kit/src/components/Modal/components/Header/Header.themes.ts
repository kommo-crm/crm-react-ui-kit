type ModalHeaderThemeKey =
  | '--crm-ui-kit-modal-header-spacing'
  | '--crm-ui-kit-modal-header-with-cross-close-button-padding-right'
  | '--crm-ui-kit-modal-header-display'
  | '--crm-ui-kit-modal-header-align-items'
  | '--crm-ui-kit-modal-header-background'
  | '--crm-ui-kit-modal-header-border-width'
  | '--crm-ui-kit-modal-header-border-style'
  | '--crm-ui-kit-modal-header-border-color'
  | '--crm-ui-kit-modal-header-border-radius'
  | '--crm-ui-kit-modal-header-padding';

export type ModalHeaderThemeType = {
  [K in ModalHeaderThemeKey]: string;
};

export const ModalHeaderTheme: ModalHeaderThemeType = {
  '--crm-ui-kit-modal-header-spacing': '16px',
  /**
   * Room for the cross, which is outside of the flow.
   */
  '--crm-ui-kit-modal-header-with-cross-close-button-padding-right': '16px',
  '--crm-ui-kit-modal-header-display': 'flex',
  '--crm-ui-kit-modal-header-align-items': 'center',
  '--crm-ui-kit-modal-header-background': 'transparent',
  '--crm-ui-kit-modal-header-border-width': '0',
  '--crm-ui-kit-modal-header-border-style': 'solid',
  '--crm-ui-kit-modal-header-border-color': 'transparent',
  '--crm-ui-kit-modal-header-border-radius': '0',
  '--crm-ui-kit-modal-header-padding': '0',
};
