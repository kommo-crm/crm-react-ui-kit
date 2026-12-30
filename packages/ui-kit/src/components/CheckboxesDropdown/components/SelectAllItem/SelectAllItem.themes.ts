type CheckboxesDropdownSelectAllItemThemeKey =
  | '--crm-ui-kit-checkboxes-dropdown-select-all-item-min-height'
  | '--crm-ui-kit-checkboxes-dropdown-select-all-item-padding'
  | '--crm-ui-kit-checkboxes-dropdown-select-all-item-padding-inline-end'
  | '--crm-ui-kit-checkboxes-dropdown-select-all-item-spacing'
  | '--crm-ui-kit-checkboxes-dropdown-select-all-item-color'
  | '--crm-ui-kit-checkboxes-dropdown-select-all-item-font-size'
  | '--crm-ui-kit-checkboxes-dropdown-select-all-item-line-height'
  | '--crm-ui-kit-checkboxes-dropdown-select-all-item-background-color'
  | '--crm-ui-kit-checkboxes-dropdown-select-all-item-hover-background-color';

export type CheckboxesDropdownSelectAllItemThemeType = {
  [K in CheckboxesDropdownSelectAllItemThemeKey]: string;
};

export const CheckboxesDropdownSelectAllItemTheme: CheckboxesDropdownSelectAllItemThemeType =
  {
    '--crm-ui-kit-checkboxes-dropdown-select-all-item-min-height': '36px',
    '--crm-ui-kit-checkboxes-dropdown-select-all-item-padding': '8px',
    '--crm-ui-kit-checkboxes-dropdown-select-all-item-padding-inline-end':
      '32px',
    '--crm-ui-kit-checkboxes-dropdown-select-all-item-spacing': '8px',
    '--crm-ui-kit-checkboxes-dropdown-select-all-item-color':
      'var(--crm-ui-kit-palette-text-secondary-light)',
    '--crm-ui-kit-checkboxes-dropdown-select-all-item-font-size':
      'var(--crm-ui-kit-base-font-size)',
    '--crm-ui-kit-checkboxes-dropdown-select-all-item-line-height': '20px',
    '--crm-ui-kit-checkboxes-dropdown-select-all-item-background-color':
      'var(--crm-ui-kit-palette-background-primary)',
    '--crm-ui-kit-checkboxes-dropdown-select-all-item-hover-background-color':
      'var(--crm-ui-kit-palette-background-default)',
  };
