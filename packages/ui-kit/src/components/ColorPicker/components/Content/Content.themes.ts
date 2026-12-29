type ColorPickerContentThemeKey =
  | '--crm-ui-kit-color-picker-content-z-index'
  | '--crm-ui-kit-color-picker-content-background-color'
  | '--crm-ui-kit-color-picker-content-padding'
  | '--crm-ui-kit-color-picker-content-border-radius'
  | '--crm-ui-kit-color-picker-content-box-shadow'
  | '--crm-ui-kit-color-picker-content-arrow-width'
  | '--crm-ui-kit-color-picker-content-arrow-height'
  | '--crm-ui-kit-color-picker-content-arrow-stroke-width'
  | '--crm-ui-kit-color-picker-content-arrow-strip-height'
  | '--crm-ui-kit-color-picker-content-offset';

export type ColorPickerContentThemeType = {
  [K in ColorPickerContentThemeKey]: string;
};

export const ColorPickerContentTheme: ColorPickerContentThemeType = {
  '--crm-ui-kit-color-picker-content-z-index': '1000',
  '--crm-ui-kit-color-picker-content-background-color':
    'var(--crm-ui-kit-palette-background-primary)',
  '--crm-ui-kit-color-picker-content-padding': '20px',
  '--crm-ui-kit-color-picker-content-border-radius':
    'var(--crm-ui-kit-border-radius-default)',
  '--crm-ui-kit-color-picker-content-box-shadow':
    '0 5px 20px 1px rgba(0, 0, 0, 0.4)',
  '--crm-ui-kit-color-picker-content-arrow-width': '20px',
  '--crm-ui-kit-color-picker-content-arrow-height': '10px',
  '--crm-ui-kit-color-picker-content-arrow-stroke-width': '1px',
  '--crm-ui-kit-color-picker-content-arrow-strip-height': '12px',
  '--crm-ui-kit-color-picker-content-offset': '2px',
};
