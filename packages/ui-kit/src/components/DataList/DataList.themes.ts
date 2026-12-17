type DataListThemeKey =
  | '--crm-ui-kit-data-list-width'
  | '--crm-ui-kit-data-list-margin'
  | '--crm-ui-kit-data-list-item-height'
  | '--crm-ui-kit-data-list-term-width'
  | '--crm-ui-kit-data-list-term-spacing'
  | '--crm-ui-kit-data-list-term-color'
  | '--crm-ui-kit-data-list-term-disabled-opacity'
  | '--crm-ui-kit-data-list-value-margin'
  | '--crm-ui-kit-data-list-hint-color'
  | '--crm-ui-kit-data-list-hint-disabled-opacity'
  | '--crm-ui-kit-data-list-hint-margin'
  | '--crm-ui-kit-data-list-hint-spacing';

export type DataListThemeType = {
  [K in DataListThemeKey]: string;
};

export const DataListPrimaryTheme: DataListThemeType = {
  '--crm-ui-kit-data-list-width': 'fit-content',
  '--crm-ui-kit-data-list-margin': '0',
  '--crm-ui-kit-data-list-item-height': '32px',
  '--crm-ui-kit-data-list-term-width': '228px',
  '--crm-ui-kit-data-list-term-spacing': '15px',
  '--crm-ui-kit-data-list-term-color':
    'var(--crm-ui-kit-palette-text-secondary-light)',
  '--crm-ui-kit-data-list-term-disabled-opacity':
    'var(--crm-ui-kit-disabled-opacity)',
  '--crm-ui-kit-data-list-value-margin': '0',
  '--crm-ui-kit-data-list-hint-color':
    'var(--crm-ui-kit-palette-text-secondary-light)',
  '--crm-ui-kit-data-list-hint-disabled-opacity':
    'var(--crm-ui-kit-disabled-opacity)',
  '--crm-ui-kit-data-list-hint-margin': '0',
  '--crm-ui-kit-data-list-hint-spacing': '4px',
};
