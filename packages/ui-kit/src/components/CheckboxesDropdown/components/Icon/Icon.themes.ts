type CheckboxesDropdownIconThemeKey =
  | '--crm-ui-kit-checkboxes-dropdown-icon-size'
  | '--crm-ui-kit-checkboxes-dropdown-icon-spacing';

export type CheckboxesDropdownIconThemeType = {
  [K in CheckboxesDropdownIconThemeKey]: string;
};

export const CheckboxesDropdownIconTheme: CheckboxesDropdownIconThemeType = {
  '--crm-ui-kit-checkboxes-dropdown-icon-size': '20px',
  '--crm-ui-kit-checkboxes-dropdown-icon-spacing': '6px',
};
