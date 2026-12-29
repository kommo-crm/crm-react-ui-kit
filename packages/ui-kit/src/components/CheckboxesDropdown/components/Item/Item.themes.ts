type CheckboxesDropdownItemThemeKey =
  | '--crm-ui-kit-checkboxes-dropdown-item-min-height'
  | '--crm-ui-kit-checkboxes-dropdown-item-padding'
  | '--crm-ui-kit-checkboxes-dropdown-item-padding-inline-end'
  | '--crm-ui-kit-checkboxes-dropdown-item-spacing'
  | '--crm-ui-kit-checkboxes-dropdown-item-color'
  | '--crm-ui-kit-checkboxes-dropdown-item-font-size'
  | '--crm-ui-kit-checkboxes-dropdown-item-line-height'
  | '--crm-ui-kit-checkboxes-dropdown-item-background-color'
  | '--crm-ui-kit-checkboxes-dropdown-item-hover-background-color';

export type CheckboxesDropdownItemThemeType = {
  [K in CheckboxesDropdownItemThemeKey]: string;
};

export const CheckboxesDropdownItemTheme: CheckboxesDropdownItemThemeType = {
  '--crm-ui-kit-checkboxes-dropdown-item-min-height': '36px',
  '--crm-ui-kit-checkboxes-dropdown-item-padding': '8px',
  '--crm-ui-kit-checkboxes-dropdown-item-padding-inline-end': '32px',
  '--crm-ui-kit-checkboxes-dropdown-item-spacing': '8px',
  '--crm-ui-kit-checkboxes-dropdown-item-color':
    'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-checkboxes-dropdown-item-font-size':
    'var(--crm-ui-kit-base-font-size)',
  '--crm-ui-kit-checkboxes-dropdown-item-line-height': '20px',
  '--crm-ui-kit-checkboxes-dropdown-item-background-color':
    'var(--crm-ui-kit-palette-background-primary)',
  '--crm-ui-kit-checkboxes-dropdown-item-hover-background-color':
    'var(--crm-ui-kit-palette-background-default)',
};
