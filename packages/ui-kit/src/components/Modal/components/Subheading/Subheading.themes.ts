type ModalSubheadingThemeKey =
  | '--crm-ui-kit-modal-subheading-spacing'
  | '--crm-ui-kit-modal-subheading-first-child-spacing'
  | '--crm-ui-kit-modal-subheading-under-actions-spacing'
  | '--crm-ui-kit-modal-subheading-font'
  | '--crm-ui-kit-modal-subheading-font-size'
  | '--crm-ui-kit-modal-subheading-line-height'
  | '--crm-ui-kit-modal-subheading-font-weight'
  | '--crm-ui-kit-modal-subheading-color'
  | '--crm-ui-kit-modal-subheading-text-align';

export type ModalSubheadingThemeType = {
  [K in ModalSubheadingThemeKey]: string;
};

export const ModalSubheadingTheme: ModalSubheadingThemeType = {
  '--crm-ui-kit-modal-subheading-spacing': '4px',
  '--crm-ui-kit-modal-subheading-first-child-spacing': '0',
  '--crm-ui-kit-modal-subheading-under-actions-spacing': '20px',
  '--crm-ui-kit-modal-subheading-font': '"PT Sans", Arial, sans-serif',
  '--crm-ui-kit-modal-subheading-font-size': '15px',
  '--crm-ui-kit-modal-subheading-line-height': '20px',
  '--crm-ui-kit-modal-subheading-font-weight': '400',
  '--crm-ui-kit-modal-subheading-color':
    'var(--crm-ui-kit-palette-text-secondary-light)',
  '--crm-ui-kit-modal-subheading-text-align': 'start',
};
