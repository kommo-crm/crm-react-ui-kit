type ModalContentThemeKey =
  | '--crm-ui-kit-modal-content-spacing'
  | '--crm-ui-kit-modal-content-first-child-spacing'
  | '--crm-ui-kit-modal-content-text-align'
  | '--crm-ui-kit-modal-content-background'
  | '--crm-ui-kit-modal-content-border-width'
  | '--crm-ui-kit-modal-content-border-style'
  | '--crm-ui-kit-modal-content-border-color'
  | '--crm-ui-kit-modal-content-border-radius'
  | '--crm-ui-kit-modal-content-padding';

export type ModalContentThemeType = {
  [K in ModalContentThemeKey]: string;
};

export const ModalContentTheme: ModalContentThemeType = {
  '--crm-ui-kit-modal-content-spacing': '24px',
  '--crm-ui-kit-modal-content-first-child-spacing': '0',
  '--crm-ui-kit-modal-content-text-align': 'start',
  '--crm-ui-kit-modal-content-background': 'transparent',
  '--crm-ui-kit-modal-content-border-width': '0',
  '--crm-ui-kit-modal-content-border-style': 'solid',
  '--crm-ui-kit-modal-content-border-color': 'transparent',
  '--crm-ui-kit-modal-content-border-radius': '0',
  '--crm-ui-kit-modal-content-padding': '0',
};
