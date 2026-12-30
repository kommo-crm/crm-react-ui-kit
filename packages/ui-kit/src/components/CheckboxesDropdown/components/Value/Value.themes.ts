type CheckboxesDropdownValueThemeKey =
  | '--crm-ui-kit-checkboxes-dropdown-value-color'
  | '--crm-ui-kit-checkboxes-dropdown-value-font-size'
  | '--crm-ui-kit-checkboxes-dropdown-value-line-height'
  | '--crm-ui-kit-checkboxes-dropdown-value-spacing'
  | '--crm-ui-kit-checkboxes-dropdown-value-focus-visible-border-color'
  | '--crm-ui-kit-checkboxes-dropdown-value-focus-visible-border-width'
  | '--crm-ui-kit-checkboxes-dropdown-value-focus-visible-border-radius';

export type CheckboxesDropdownValueThemeType = {
  [K in CheckboxesDropdownValueThemeKey]: string;
};

export const CheckboxesDropdownValueTheme: CheckboxesDropdownValueThemeType = {
  '--crm-ui-kit-checkboxes-dropdown-value-color':
    'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-checkboxes-dropdown-value-font-size':
    'var(--crm-ui-kit-base-font-size)',
  '--crm-ui-kit-checkboxes-dropdown-value-line-height': '20px',
  '--crm-ui-kit-checkboxes-dropdown-value-spacing': '8px',
  '--crm-ui-kit-checkboxes-dropdown-value-focus-visible-border-color':
    'var(--crm-ui-kit-palette-focus-visible-color)',
  '--crm-ui-kit-checkboxes-dropdown-value-focus-visible-border-width': '1px',
  '--crm-ui-kit-checkboxes-dropdown-value-focus-visible-border-radius':
    'var(--crm-ui-kit-border-radius-default)',
};
