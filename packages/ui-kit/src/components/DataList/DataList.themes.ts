import { TextPrimaryTheme, type TextTheme } from '@ui-kit/components/Text';

type DataListThemeKey =
  | '--crm-ui-kit-data-list-term-color'
  | '--crm-ui-kit-data-list-value-color'
  | '--crm-ui-kit-data-list-hint-color'
  | '--crm-ui-kit-data-list-invalid-color'
  | '--crm-ui-kit-data-list-error-color'
  | '--crm-ui-kit-data-list-error-background-color'
  | '--crm-ui-kit-data-list-error-border-radius'
  | '--crm-ui-kit-data-list-error-max-width'
  | '--crm-ui-kit-data-list-error-offset'
  | '--crm-ui-kit-data-list-error-padding-x'
  | '--crm-ui-kit-data-list-error-padding-y'
  | '--crm-ui-kit-data-list-error-arrow-width'
  | '--crm-ui-kit-data-list-hint-font-size'
  | '--crm-ui-kit-data-list-hint-gap'
  | '--crm-ui-kit-data-list-min-height'
  | '--crm-ui-kit-data-list-column-gap'
  | '--crm-ui-kit-data-list-disabled-opacity';

export type DataListTheme = {
  [K in DataListThemeKey]: string;
};

const DataListBaseThemeValues = {
  '--crm-ui-kit-data-list-error-color': 'var(--crm-ui-kit-color-white)',
  '--crm-ui-kit-data-list-error-background-color':
    'var(--crm-ui-kit-color-error)',
  '--crm-ui-kit-data-list-error-border-radius':
    'var(--crm-ui-kit-border-radius-default)',
  '--crm-ui-kit-data-list-error-max-width': '240px',
  '--crm-ui-kit-data-list-error-offset': '5px',
  '--crm-ui-kit-data-list-error-padding-x': '9px',
  '--crm-ui-kit-data-list-error-padding-y': '5px',
  '--crm-ui-kit-data-list-error-arrow-width': '4px',
  '--crm-ui-kit-data-list-hint-font-size': '13px',
  '--crm-ui-kit-data-list-hint-gap': '4px',
  '--crm-ui-kit-data-list-min-height': '32px',
  '--crm-ui-kit-data-list-column-gap': '15px',
  '--crm-ui-kit-data-list-disabled-opacity':
    'var(--crm-ui-kit-disabled-opacity)',
};

export const DataListPrimaryTheme: DataListTheme = {
  ...DataListBaseThemeValues,
  '--crm-ui-kit-data-list-term-color':
    'var(--crm-ui-kit-palette-text-secondary-light)',
  '--crm-ui-kit-data-list-value-color':
    'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-data-list-hint-color':
    'var(--crm-ui-kit-palette-text-secondary-light)',
  '--crm-ui-kit-data-list-invalid-color':
    'var(--crm-ui-kit-palette-border-error)',
};

export const DataListInvalidTextTheme: TextTheme = {
  ...TextPrimaryTheme,
  '--crm-ui-kit-text-color': 'var(--crm-ui-kit-data-list-error-color)',
  '--crm-ui-kit-text-size-m-line-height': '15px',
};
