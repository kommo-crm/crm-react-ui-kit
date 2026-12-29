type SelectGroupTitleThemeKey =
  | '--crm-ui-kit-select-group-title-height'
  | '--crm-ui-kit-select-group-title-padding'
  | '--crm-ui-kit-select-group-title-font'
  | '--crm-ui-kit-select-group-title-font-size'
  | '--crm-ui-kit-select-group-title-line-height'
  | '--crm-ui-kit-select-group-title-font-weight'
  | '--crm-ui-kit-select-group-title-color'
  | '--crm-ui-kit-select-group-title-background-color';

export type SelectGroupTitleThemeType = {
  [K in SelectGroupTitleThemeKey]: string;
};

export const SelectGroupTitleTheme: SelectGroupTitleThemeType = {
  '--crm-ui-kit-select-group-title-height': '36px',
  '--crm-ui-kit-select-group-title-padding': '0px 12px 0px 22px',
  '--crm-ui-kit-select-group-title-font': 'PT Sans',
  '--crm-ui-kit-select-group-title-font-size':
    'var(--crm-ui-kit-base-font-size)',
  '--crm-ui-kit-select-group-title-line-height': '20px',
  '--crm-ui-kit-select-group-title-font-weight': '700',
  '--crm-ui-kit-select-group-title-color':
    'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-select-group-title-background-color':
    'var(--crm-ui-kit-palette-background-secondary-800)',
};
