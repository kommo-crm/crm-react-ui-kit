type CheckboxesDropdownArrowThemeKey =
  | '--crm-ui-kit-checkboxes-dropdown-arrow-size'
  | '--crm-ui-kit-checkboxes-dropdown-arrow-color'
  | '--crm-ui-kit-checkboxes-dropdown-arrow-loading-color';

export type CheckboxesDropdownArrowThemeType = {
  [K in CheckboxesDropdownArrowThemeKey]: string;
};

export const CheckboxesDropdownArrowTheme: CheckboxesDropdownArrowThemeType = {
  '--crm-ui-kit-checkboxes-dropdown-arrow-size': '20px',
  '--crm-ui-kit-checkboxes-dropdown-arrow-color':
    'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-checkboxes-dropdown-arrow-loading-color':
    'var(--crm-ui-kit-palette-spinner-border-color)',
};
