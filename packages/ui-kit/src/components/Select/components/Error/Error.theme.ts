type SelectErrorThemeKey =
  | '--crm-ui-kit-select-error-height'
  | '--crm-ui-kit-select-error-padding'
  | '--crm-ui-kit-select-error-font-size'
  | '--crm-ui-kit-select-error-line-height'
  | '--crm-ui-kit-select-error-color';

export type SelectErrorThemeType = {
  [K in SelectErrorThemeKey]: string;
};

export const SelectErrorTheme: SelectErrorThemeType = {
  '--crm-ui-kit-select-error-height': '36px',
  '--crm-ui-kit-select-error-padding': '0 7px 0 8px',
  '--crm-ui-kit-select-error-font-size': 'var(--crm-ui-kit-base-font-size)',
  '--crm-ui-kit-select-error-line-height': '20px',
  '--crm-ui-kit-select-error-color':
    'var(--crm-ui-kit-palette-select-error-color)',
};
