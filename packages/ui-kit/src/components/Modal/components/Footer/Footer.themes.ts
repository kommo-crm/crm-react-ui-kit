type ModalFooterThemeKey =
  | '--crm-ui-kit-modal-footer-spacing'
  | '--crm-ui-kit-modal-footer-first-child-spacing'
  | '--crm-ui-kit-modal-footer-background'
  | '--crm-ui-kit-modal-footer-border-width'
  | '--crm-ui-kit-modal-footer-border-style'
  | '--crm-ui-kit-modal-footer-border-color'
  | '--crm-ui-kit-modal-footer-border-radius'
  | '--crm-ui-kit-modal-footer-padding';

export type ModalFooterThemeType = {
  [K in ModalFooterThemeKey]: string;
};

export const ModalFooterTheme: ModalFooterThemeType = {
  '--crm-ui-kit-modal-footer-spacing': '24px',
  '--crm-ui-kit-modal-footer-first-child-spacing': '0',
  '--crm-ui-kit-modal-footer-background': 'transparent',
  '--crm-ui-kit-modal-footer-border-width': '0',
  '--crm-ui-kit-modal-footer-border-style': 'solid',
  '--crm-ui-kit-modal-footer-border-color': 'transparent',
  '--crm-ui-kit-modal-footer-border-radius': '0',
  '--crm-ui-kit-modal-footer-padding': '0',
};
