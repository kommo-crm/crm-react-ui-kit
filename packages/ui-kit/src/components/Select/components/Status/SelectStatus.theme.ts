type SelectStatusThemeKey =
  | '--crm-ui-kit-select-status-height'
  | '--crm-ui-kit-select-status-padding'
  | '--crm-ui-kit-select-status-gap';

export const SelectStatusTheme: SelectStatusThemeType = {
  '--crm-ui-kit-select-status-height': '36px',
  '--crm-ui-kit-select-status-padding': '0 7px 0 8px',
  '--crm-ui-kit-select-status-gap': '0.25em',
};

export type SelectStatusThemeType = {
  [K in SelectStatusThemeKey]: string;
};
