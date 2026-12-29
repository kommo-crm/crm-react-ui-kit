type ModalDescriptionThemeKey =
  | '--crm-ui-kit-modal-description-spacing'
  | '--crm-ui-kit-modal-description-first-child-spacing'
  | '--crm-ui-kit-modal-description-font'
  | '--crm-ui-kit-modal-description-font-size'
  | '--crm-ui-kit-modal-description-line-height'
  | '--crm-ui-kit-modal-description-font-weight'
  | '--crm-ui-kit-modal-description-color'
  | '--crm-ui-kit-modal-description-text-align';

export type ModalDescriptionThemeType = {
  [K in ModalDescriptionThemeKey]: string;
};

export const ModalDescriptionTheme: ModalDescriptionThemeType = {
  '--crm-ui-kit-modal-description-spacing': '16px',
  '--crm-ui-kit-modal-description-first-child-spacing': '0',
  '--crm-ui-kit-modal-description-font': '"PT Sans", Arial, sans-serif',
  '--crm-ui-kit-modal-description-font-size': '15px',
  '--crm-ui-kit-modal-description-line-height': '20px',
  '--crm-ui-kit-modal-description-font-weight': '400',
  '--crm-ui-kit-modal-description-color':
    'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-modal-description-text-align': 'start',
};
