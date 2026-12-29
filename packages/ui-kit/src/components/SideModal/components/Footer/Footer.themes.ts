type SideModalFooterThemeKey =
  | '--crm-ui-kit-side-modal-footer-background'
  | '--crm-ui-kit-side-modal-footer-border-width'
  | '--crm-ui-kit-side-modal-footer-border-style'
  | '--crm-ui-kit-side-modal-footer-border-color'
  | '--crm-ui-kit-side-modal-footer-border-radius'
  | '--crm-ui-kit-side-modal-footer-padding'
  | '--crm-ui-kit-side-modal-footer-flex-shrink';

export type SideModalFooterThemeType = {
  [K in SideModalFooterThemeKey]: string;
};

export const SideModalFooterTheme: SideModalFooterThemeType = {
  '--crm-ui-kit-side-modal-footer-background':
    'var(--crm-ui-kit-palette-background-primary)',
  '--crm-ui-kit-side-modal-footer-border-width': '1px 0 0',
  '--crm-ui-kit-side-modal-footer-border-style': 'solid',
  '--crm-ui-kit-side-modal-footer-border-color':
    'var(--crm-ui-kit-palette-border-primary)',
  '--crm-ui-kit-side-modal-footer-border-radius': '0',
  '--crm-ui-kit-side-modal-footer-padding': '14px 32px',
  '--crm-ui-kit-side-modal-footer-flex-shrink': '0',
};
