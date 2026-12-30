type SelectEmptyThemeKey =
  | '--crm-ui-kit-select-empty-height'
  | '--crm-ui-kit-select-empty-padding'
  | '--crm-ui-kit-select-empty-font-size'
  | '--crm-ui-kit-select-empty-line-height';

export type SelectEmptyThemeType = {
  [K in SelectEmptyThemeKey]: string;
};

export const SelectEmptyTheme: SelectEmptyThemeType = {
  '--crm-ui-kit-select-empty-height': '36px',
  '--crm-ui-kit-select-empty-padding': '0 7px 0 8px',
  '--crm-ui-kit-select-empty-font-size': 'var(--crm-ui-kit-base-font-size)',
  '--crm-ui-kit-select-empty-line-height': '20px',
};
