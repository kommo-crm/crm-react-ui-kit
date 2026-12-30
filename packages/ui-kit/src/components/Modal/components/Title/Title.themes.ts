type ModalTitleThemeKey =
  | '--crm-ui-kit-modal-title-margin'
  | '--crm-ui-kit-modal-title-flex'
  | '--crm-ui-kit-modal-title-min-width'
  | '--crm-ui-kit-modal-title-font'
  | '--crm-ui-kit-modal-title-font-size'
  | '--crm-ui-kit-modal-title-line-height'
  | '--crm-ui-kit-modal-title-font-weight'
  | '--crm-ui-kit-modal-title-color'
  | '--crm-ui-kit-modal-title-text-align';

export type ModalTitleThemeType = {
  [K in ModalTitleThemeKey]: string;
};

export const ModalTitleTheme: ModalTitleThemeType = {
  '--crm-ui-kit-modal-title-margin': '0',
  '--crm-ui-kit-modal-title-flex': '1',
  '--crm-ui-kit-modal-title-min-width': '0',
  '--crm-ui-kit-modal-title-font': '"PT Sans", Arial, sans-serif',
  '--crm-ui-kit-modal-title-font-size': '18px',
  '--crm-ui-kit-modal-title-line-height': '24px',
  '--crm-ui-kit-modal-title-font-weight': '400',
  '--crm-ui-kit-modal-title-color': 'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-modal-title-text-align': 'start',
};
