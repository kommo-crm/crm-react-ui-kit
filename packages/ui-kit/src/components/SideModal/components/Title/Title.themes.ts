type SideModalTitleThemeKey =
  | '--crm-ui-kit-side-modal-title-font'
  | '--crm-ui-kit-side-modal-title-font-size'
  | '--crm-ui-kit-side-modal-title-line-height'
  | '--crm-ui-kit-side-modal-title-font-weight'
  | '--crm-ui-kit-side-modal-title-color'
  | '--crm-ui-kit-side-modal-title-text-align'
  | '--crm-ui-kit-side-modal-title-margin'
  | '--crm-ui-kit-side-modal-title-grid-column';

export type SideModalTitleThemeType = {
  [K in SideModalTitleThemeKey]: string;
};

export const SideModalTitleTheme: SideModalTitleThemeType = {
  '--crm-ui-kit-side-modal-title-font': '"PT Sans", Arial, sans-serif',
  '--crm-ui-kit-side-modal-title-font-size': '24px',
  '--crm-ui-kit-side-modal-title-line-height': '31px',
  '--crm-ui-kit-side-modal-title-font-weight': '700',
  '--crm-ui-kit-side-modal-title-color':
    'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-side-modal-title-text-align': 'start',
  '--crm-ui-kit-side-modal-title-margin': '0 0 22px',
  '--crm-ui-kit-side-modal-title-grid-column': '1',
};
