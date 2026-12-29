type DatePickerContentThemeKey =
  | '--crm-ui-kit-date-picker-content-z-index'
  | '--crm-ui-kit-date-picker-content-offset'
  | '--crm-ui-kit-date-picker-content-font'
  | '--crm-ui-kit-date-picker-content-font-weight';

export type DatePickerContentThemeType = {
  [K in DatePickerContentThemeKey]: string;
};

export const DatePickerContentTheme: DatePickerContentThemeType = {
  '--crm-ui-kit-date-picker-content-z-index': '1000',
  '--crm-ui-kit-date-picker-content-offset': '2px',
  '--crm-ui-kit-date-picker-content-font': '"PT Sans", Arial, sans-serif',
  '--crm-ui-kit-date-picker-content-font-weight': '400',
};
