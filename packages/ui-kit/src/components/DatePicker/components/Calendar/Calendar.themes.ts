type DatePickerCalendarThemeKey =
  | '--crm-ui-kit-date-picker-calendar-background-color'
  | '--crm-ui-kit-date-picker-calendar-border-color'
  | '--crm-ui-kit-date-picker-calendar-caption-color'
  | '--crm-ui-kit-date-picker-calendar-arrow-color'
  | '--crm-ui-kit-date-picker-calendar-weekday-color'
  | '--crm-ui-kit-date-picker-calendar-day-color'
  | '--crm-ui-kit-date-picker-calendar-day-disabled-color'
  | '--crm-ui-kit-date-picker-calendar-day-hover-background-color'
  | '--crm-ui-kit-date-picker-calendar-range-background-color'
  | '--crm-ui-kit-date-picker-calendar-day-selected-background-color'
  | '--crm-ui-kit-date-picker-calendar-day-today-color'
  | '--crm-ui-kit-date-picker-calendar-width'
  | '--crm-ui-kit-date-picker-calendar-border-width'
  | '--crm-ui-kit-date-picker-calendar-border-radius'
  | '--crm-ui-kit-date-picker-calendar-selected-border-radius'
  | '--crm-ui-kit-date-picker-calendar-height'
  | '--crm-ui-kit-date-picker-calendar-padding'
  | '--crm-ui-kit-date-picker-calendar-spacing'
  | '--crm-ui-kit-date-picker-calendar-caption-height'
  | '--crm-ui-kit-date-picker-calendar-caption-spacing'
  | '--crm-ui-kit-date-picker-calendar-arrow-size'
  | '--crm-ui-kit-date-picker-calendar-arrow-icon-width'
  | '--crm-ui-kit-date-picker-calendar-arrow-icon-height'
  | '--crm-ui-kit-date-picker-calendar-arrow-icon-stroke-width'
  | '--crm-ui-kit-date-picker-calendar-caption-font-size'
  | '--crm-ui-kit-date-picker-calendar-caption-line-height'
  | '--crm-ui-kit-date-picker-calendar-weekday-font-size'
  | '--crm-ui-kit-date-picker-calendar-weekday-line-height'
  | '--crm-ui-kit-date-picker-calendar-weekday-row-padding-bottom'
  | '--crm-ui-kit-date-picker-calendar-weekday-padding'
  | '--crm-ui-kit-date-picker-calendar-day-width'
  | '--crm-ui-kit-date-picker-calendar-day-height'
  | '--crm-ui-kit-date-picker-calendar-day-padding'
  | '--crm-ui-kit-date-picker-calendar-day-border-radius'
  | '--crm-ui-kit-date-picker-calendar-range-endpoint-border-radius'
  | '--crm-ui-kit-date-picker-calendar-range-middle-border-radius'
  | '--crm-ui-kit-date-picker-calendar-day-font-size'
  | '--crm-ui-kit-date-picker-calendar-day-line-height'
  | '--crm-ui-kit-date-picker-calendar-day-selected-font-weight'
  | '--crm-ui-kit-date-picker-calendar-day-today-font-weight'
  | '--crm-ui-kit-date-picker-calendar-font'
  | '--crm-ui-kit-date-picker-calendar-font-weight';

export type DatePickerCalendarThemeType = {
  [K in DatePickerCalendarThemeKey]: string;
};

export const DatePickerCalendarTheme: DatePickerCalendarThemeType = {
  '--crm-ui-kit-date-picker-calendar-background-color':
    'var(--crm-ui-kit-palette-background-primary)',
  '--crm-ui-kit-date-picker-calendar-border-color':
    'var(--crm-ui-kit-palette-border-primary)',
  '--crm-ui-kit-date-picker-calendar-caption-color':
    'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-date-picker-calendar-arrow-color':
    'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-date-picker-calendar-weekday-color':
    'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-date-picker-calendar-day-color':
    'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-date-picker-calendar-day-disabled-color':
    'var(--crm-ui-kit-palette-text-secondary-light)',
  '--crm-ui-kit-date-picker-calendar-day-hover-background-color':
    'var(--crm-ui-kit-palette-calendar-hover-background)',
  '--crm-ui-kit-date-picker-calendar-range-background-color':
    'var(--crm-ui-kit-palette-calendar-range-background)',
  '--crm-ui-kit-date-picker-calendar-day-selected-background-color':
    'var(--crm-ui-kit-palette-calendar-selected-background)',
  '--crm-ui-kit-date-picker-calendar-day-today-color':
    'var(--crm-ui-kit-palette-calendar-today-color)',
  '--crm-ui-kit-date-picker-calendar-width': '239px',
  '--crm-ui-kit-date-picker-calendar-border-width': '1px',
  '--crm-ui-kit-date-picker-calendar-border-radius':
    'var(--crm-ui-kit-border-radius-default)',
  '--crm-ui-kit-date-picker-calendar-selected-border-radius': '3px',
  '--crm-ui-kit-date-picker-calendar-height': '237px',
  '--crm-ui-kit-date-picker-calendar-padding': '10px',
  '--crm-ui-kit-date-picker-calendar-spacing': '4px',
  '--crm-ui-kit-date-picker-calendar-caption-height': '18px',
  '--crm-ui-kit-date-picker-calendar-caption-spacing': '8px',
  '--crm-ui-kit-date-picker-calendar-arrow-size': '20px',
  '--crm-ui-kit-date-picker-calendar-arrow-icon-width': '4px',
  '--crm-ui-kit-date-picker-calendar-arrow-icon-height': '9px',
  '--crm-ui-kit-date-picker-calendar-arrow-icon-stroke-width': '1px',
  '--crm-ui-kit-date-picker-calendar-caption-font-size': '15px',
  '--crm-ui-kit-date-picker-calendar-caption-line-height': '20px',
  '--crm-ui-kit-date-picker-calendar-weekday-font-size': '8px',
  '--crm-ui-kit-date-picker-calendar-weekday-line-height': '10px',
  '--crm-ui-kit-date-picker-calendar-weekday-row-padding-bottom': '1px',
  '--crm-ui-kit-date-picker-calendar-weekday-padding': '4px 3px 0',
  '--crm-ui-kit-date-picker-calendar-day-width': '31px',
  '--crm-ui-kit-date-picker-calendar-day-height': '29px',
  '--crm-ui-kit-date-picker-calendar-day-padding': '2px 3px',
  '--crm-ui-kit-date-picker-calendar-day-border-radius': '20px',
  '--crm-ui-kit-date-picker-calendar-range-endpoint-border-radius': '14.5px',
  '--crm-ui-kit-date-picker-calendar-range-middle-border-radius': '0px',
  '--crm-ui-kit-date-picker-calendar-day-font-size': '13px',
  '--crm-ui-kit-date-picker-calendar-day-line-height': '16px',
  '--crm-ui-kit-date-picker-calendar-day-selected-font-weight': '700',
  '--crm-ui-kit-date-picker-calendar-day-today-font-weight': '700',
  '--crm-ui-kit-date-picker-calendar-font': '"PT Sans", Arial, sans-serif',
  '--crm-ui-kit-date-picker-calendar-font-weight': '400',
};
