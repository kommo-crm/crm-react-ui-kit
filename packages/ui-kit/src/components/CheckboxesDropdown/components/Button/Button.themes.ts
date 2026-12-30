type CheckboxesDropdownButtonThemeKey =
  | '--crm-ui-kit-checkboxes-dropdown-button-min-height'
  | '--crm-ui-kit-checkboxes-dropdown-button-padding'
  | '--crm-ui-kit-checkboxes-dropdown-button-spacing'
  | '--crm-ui-kit-checkboxes-dropdown-button-border-width'
  | '--crm-ui-kit-checkboxes-dropdown-button-border-radius'
  | '--crm-ui-kit-checkboxes-dropdown-button-border-color'
  | '--crm-ui-kit-checkboxes-dropdown-button-invalid-border-color'
  | '--crm-ui-kit-checkboxes-dropdown-button-focus-visible-border-width'
  | '--crm-ui-kit-checkboxes-dropdown-button-focus-visible-border-radius'
  | '--crm-ui-kit-checkboxes-dropdown-button-focus-visible-border-color'
  | '--crm-ui-kit-checkboxes-dropdown-button-background-color'
  | '--crm-ui-kit-checkboxes-dropdown-button-hover-background-color'
  | '--crm-ui-kit-checkboxes-dropdown-button-disabled-opacity';

export type CheckboxesDropdownButtonThemeType = {
  [K in CheckboxesDropdownButtonThemeKey]: string;
};

export const CheckboxesDropdownButtonTheme: CheckboxesDropdownButtonThemeType =
  {
    '--crm-ui-kit-checkboxes-dropdown-button-min-height': '36px',
    '--crm-ui-kit-checkboxes-dropdown-button-padding': '7px 8px',
    '--crm-ui-kit-checkboxes-dropdown-button-spacing': '8px',
    '--crm-ui-kit-checkboxes-dropdown-button-border-width': '1px',
    '--crm-ui-kit-checkboxes-dropdown-button-border-radius':
      'var(--crm-ui-kit-border-radius-default)',
    '--crm-ui-kit-checkboxes-dropdown-button-border-color':
      'var(--crm-ui-kit-palette-border-default)',
    '--crm-ui-kit-checkboxes-dropdown-button-invalid-border-color':
      'var(--crm-ui-kit-palette-border-error)',
    '--crm-ui-kit-checkboxes-dropdown-button-focus-visible-border-width':
      'var(--crm-ui-kit-checkboxes-dropdown-button-border-width)',
    '--crm-ui-kit-checkboxes-dropdown-button-focus-visible-border-radius':
      'var(--crm-ui-kit-checkboxes-dropdown-button-border-radius)',
    '--crm-ui-kit-checkboxes-dropdown-button-focus-visible-border-color':
      'var(--crm-ui-kit-palette-focus-visible-color)',
    '--crm-ui-kit-checkboxes-dropdown-button-background-color':
      'var(--crm-ui-kit-palette-background-primary)',
    '--crm-ui-kit-checkboxes-dropdown-button-hover-background-color':
      'var(--crm-ui-kit-palette-background-secondary-100)',
    '--crm-ui-kit-checkboxes-dropdown-button-disabled-opacity': '0.5',
  };
