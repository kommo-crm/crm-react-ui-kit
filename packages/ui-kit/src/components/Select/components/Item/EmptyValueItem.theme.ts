type SelectEmptyValueItemThemeKey =
  | '--crm-ui-kit-select-empty-value-item-padding'
  | '--crm-ui-kit-select-empty-value-item-margin'
  | '--crm-ui-kit-select-empty-value-item-font-size'
  | '--crm-ui-kit-select-empty-value-item-font-weight'
  | '--crm-ui-kit-select-empty-value-item-selected-background-color'
  | '--crm-ui-kit-select-empty-value-item-selected-background'
  | '--crm-ui-kit-select-empty-value-item-hovered-background-color'
  | '--crm-ui-kit-select-empty-value-item-hover-background-color'
  | '--crm-ui-kit-select-empty-value-item-color';

export type SelectEmptyValueItemThemeType = {
  [K in SelectEmptyValueItemThemeKey]: string;
};

export const SelectEmptyValueItemTheme: SelectEmptyValueItemThemeType = {
  '--crm-ui-kit-select-empty-value-item-padding': '8px 6px 8px 22px',
  '--crm-ui-kit-select-empty-value-item-margin': '0px -11px 0px 0px',
  '--crm-ui-kit-select-empty-value-item-font-size':
    'var(--crm-ui-kit-base-font-size)',
  '--crm-ui-kit-select-empty-value-item-font-weight': '400',
  '--crm-ui-kit-select-empty-value-item-selected-background-color':
    'var(--crm-ui-kit-palette-background-default)',
  '--crm-ui-kit-select-empty-value-item-selected-background':
    'var(--crm-ui-kit-icon-check-mark) 8px 14px no-repeat',
  '--crm-ui-kit-select-empty-value-item-hovered-background-color':
    'var(--crm-ui-kit-palette-background-default)',
  '--crm-ui-kit-select-empty-value-item-hover-background-color':
    'var(--crm-ui-kit-palette-background-default)',
  '--crm-ui-kit-select-empty-value-item-color':
    'var(--crm-ui-kit-palette-text-secondary-light)',
};
