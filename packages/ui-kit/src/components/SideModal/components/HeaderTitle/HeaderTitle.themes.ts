type SideModalHeaderTitleThemeKey =
  | '--crm-ui-kit-side-modal-header-title-font'
  | '--crm-ui-kit-side-modal-header-title-font-size'
  | '--crm-ui-kit-side-modal-header-title-line-height'
  | '--crm-ui-kit-side-modal-header-title-font-weight'
  | '--crm-ui-kit-side-modal-header-title-color'
  | '--crm-ui-kit-side-modal-header-title-text-align'
  | '--crm-ui-kit-side-modal-header-title-margin'
  | '--crm-ui-kit-side-modal-header-title-grid-column';

export type SideModalHeaderTitleThemeType = {
  [K in SideModalHeaderTitleThemeKey]: string;
};

export const SideModalHeaderTitleTheme: SideModalHeaderTitleThemeType = {
  '--crm-ui-kit-side-modal-header-title-font': '"PT Sans", Arial, sans-serif',
  '--crm-ui-kit-side-modal-header-title-font-size': '24px',
  '--crm-ui-kit-side-modal-header-title-line-height': '31px',
  '--crm-ui-kit-side-modal-header-title-font-weight': '700',
  '--crm-ui-kit-side-modal-header-title-color':
    'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-side-modal-header-title-text-align': 'start',
  '--crm-ui-kit-side-modal-header-title-margin': '0 0 22px',
  '--crm-ui-kit-side-modal-header-title-grid-column': '1',
};
