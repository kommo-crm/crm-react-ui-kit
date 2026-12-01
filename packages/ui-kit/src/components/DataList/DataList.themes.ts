type DataListThemeKey =
  | '--crm-ui-kit-data-list-term-color'
  | '--crm-ui-kit-data-list-value-color'
  | '--crm-ui-kit-data-list-hint-color'
  | '--crm-ui-kit-data-list-invalid-color'
  | '--crm-ui-kit-data-list-hint-font-size'
  | '--crm-ui-kit-data-list-hint-gap'
  | '--crm-ui-kit-data-list-min-height'
  | '--crm-ui-kit-data-list-column-gap'
  | '--crm-ui-kit-data-list-disabled-opacity';

export type DataListTheme = {
  [K in DataListThemeKey]: string;
};

const DataListBaseThemeValues = {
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
