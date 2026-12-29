type ModalHeaderTitleThemeKey =
  | '--crm-ui-kit-modal-header-title-margin'
  | '--crm-ui-kit-modal-header-title-flex'
  | '--crm-ui-kit-modal-header-title-min-width'
  | '--crm-ui-kit-modal-header-title-font'
  | '--crm-ui-kit-modal-header-title-font-size'
  | '--crm-ui-kit-modal-header-title-line-height'
  | '--crm-ui-kit-modal-header-title-font-weight'
  | '--crm-ui-kit-modal-header-title-color'
  | '--crm-ui-kit-modal-header-title-text-align';

export type ModalHeaderTitleThemeType = {
  [K in ModalHeaderTitleThemeKey]: string;
};

export const ModalHeaderTitleTheme: ModalHeaderTitleThemeType = {
  '--crm-ui-kit-modal-header-title-margin': '0',
  '--crm-ui-kit-modal-header-title-flex': '1',
  '--crm-ui-kit-modal-header-title-min-width': '0',
  '--crm-ui-kit-modal-header-title-font': '"PT Sans", Arial, sans-serif',
  '--crm-ui-kit-modal-header-title-font-size': '18px',
  '--crm-ui-kit-modal-header-title-line-height': '24px',
  '--crm-ui-kit-modal-header-title-font-weight': '400',
  '--crm-ui-kit-modal-header-title-color':
    'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-modal-header-title-text-align': 'start',
};
