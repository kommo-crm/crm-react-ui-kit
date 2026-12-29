type DatePickerIconThemeKey =
  | '--crm-ui-kit-date-picker-icon-color'
  | '--crm-ui-kit-date-picker-icon-size';

export type DatePickerIconThemeType = {
  [K in DatePickerIconThemeKey]: string;
};

export const DatePickerIconTheme: DatePickerIconThemeType = {
  '--crm-ui-kit-date-picker-icon-color':
    'var(--crm-ui-kit-color-quick-silver-gray)',
  '--crm-ui-kit-date-picker-icon-size': '11px',
};
