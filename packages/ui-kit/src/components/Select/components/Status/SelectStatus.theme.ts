type SelectStatusThemeKey =
  | '--crm-ui-kit-select-status-height'
  | '--crm-ui-kit-select-status-padding'
  | '--crm-ui-kit-select-status-font-size'
  | '--crm-ui-kit-select-status-line-height'
  | '--crm-ui-kit-select-status-error-color';

export const SelectStatusTheme: SelectStatusThemeType = {
  '--crm-ui-kit-select-status-height': '36px',
  '--crm-ui-kit-select-status-padding': '0 7px 0 8px',
  '--crm-ui-kit-select-status-font-size': 'var(--crm-ui-kit-base-font-size)',
  '--crm-ui-kit-select-status-line-height': '20px',
  '--crm-ui-kit-select-status-error-color':
    'var(--crm-ui-kit-palette-select-error-color)',
};

export type SelectStatusThemeType = {
  [K in SelectStatusThemeKey]: string;
};
