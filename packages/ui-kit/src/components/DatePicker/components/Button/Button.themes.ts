type DatePickerButtonThemeKey =
  | '--crm-ui-kit-date-picker-button-background-color'
  | '--crm-ui-kit-date-picker-button-border-color'
  | '--crm-ui-kit-date-picker-button-color'
  | '--crm-ui-kit-date-picker-button-width'
  | '--crm-ui-kit-date-picker-button-height'
  | '--crm-ui-kit-date-picker-button-padding'
  | '--crm-ui-kit-date-picker-button-border-width'
  | '--crm-ui-kit-date-picker-button-border-radius'
  | '--crm-ui-kit-date-picker-button-spacing'
  | '--crm-ui-kit-date-picker-button-font-size'
  | '--crm-ui-kit-date-picker-button-line-height'
  | '--crm-ui-kit-date-picker-button-font'
  | '--crm-ui-kit-date-picker-button-font-weight';

export type DatePickerButtonThemeType = {
  [K in DatePickerButtonThemeKey]: string;
};

export const DatePickerButtonTheme: DatePickerButtonThemeType = {
  '--crm-ui-kit-date-picker-button-background-color':
    'var(--crm-ui-kit-palette-background-primary)',
  '--crm-ui-kit-date-picker-button-border-color':
    'var(--crm-ui-kit-palette-border-primary)',
  '--crm-ui-kit-date-picker-button-color':
    'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-date-picker-button-width': '239px',
  '--crm-ui-kit-date-picker-button-height': '35px',
  '--crm-ui-kit-date-picker-button-padding': '7px 9px',
  '--crm-ui-kit-date-picker-button-border-width': '1px',
  '--crm-ui-kit-date-picker-button-border-radius':
    'var(--crm-ui-kit-border-radius-default)',
  '--crm-ui-kit-date-picker-button-spacing': '8px',
  '--crm-ui-kit-date-picker-button-font-size': '15px',
  '--crm-ui-kit-date-picker-button-line-height': '20px',
  '--crm-ui-kit-date-picker-button-font': '"PT Sans", Arial, sans-serif',
  '--crm-ui-kit-date-picker-button-font-weight': '400',
};
