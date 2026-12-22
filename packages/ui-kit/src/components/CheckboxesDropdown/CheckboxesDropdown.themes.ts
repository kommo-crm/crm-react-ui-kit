type KeyType<T extends string> = {
  [K in T]: string;
};

type CheckboxesDropdownThemeKey =
  | '--crm-ui-kit-checkboxes-dropdown-control-min-height'
  | '--crm-ui-kit-checkboxes-dropdown-control-padding-block'
  | '--crm-ui-kit-checkboxes-dropdown-control-padding-inline'
  | '--crm-ui-kit-checkboxes-dropdown-control-gap'
  | '--crm-ui-kit-checkboxes-dropdown-control-border-width'
  | '--crm-ui-kit-checkboxes-dropdown-control-border-radius'
  | '--crm-ui-kit-checkboxes-dropdown-control-background-color'
  | '--crm-ui-kit-checkboxes-dropdown-control-hover-background-color'
  | '--crm-ui-kit-checkboxes-dropdown-control-border-color'
  | '--crm-ui-kit-checkboxes-dropdown-control-focused-border-color'
  | '--crm-ui-kit-checkboxes-dropdown-control-invalid-border-color'
  | '--crm-ui-kit-checkboxes-dropdown-control-disabled-opacity'
  | '--crm-ui-kit-checkboxes-dropdown-value-color'
  | '--crm-ui-kit-checkboxes-dropdown-value-font-size'
  | '--crm-ui-kit-checkboxes-dropdown-value-line-height'
  | '--crm-ui-kit-checkboxes-dropdown-value-row-gap'
  | '--crm-ui-kit-checkboxes-dropdown-value-label-color'
  | '--crm-ui-kit-checkboxes-dropdown-value-label-gap'
  | '--crm-ui-kit-checkboxes-dropdown-arrow-color'
  | '--crm-ui-kit-checkboxes-dropdown-arrow-size'
  | '--crm-ui-kit-checkboxes-dropdown-spinner-color'
  | '--crm-ui-kit-checkboxes-dropdown-error-color'
  | '--crm-ui-kit-checkboxes-dropdown-error-font-size'
  | '--crm-ui-kit-checkboxes-dropdown-error-line-height'
  | '--crm-ui-kit-checkboxes-dropdown-error-gap'
  | '--crm-ui-kit-checkboxes-dropdown-list-max-height'
  | '--crm-ui-kit-checkboxes-dropdown-list-border-width'
  | '--crm-ui-kit-checkboxes-dropdown-list-border-radius'
  | '--crm-ui-kit-checkboxes-dropdown-list-border-color'
  | '--crm-ui-kit-checkboxes-dropdown-list-background-color'
  | '--crm-ui-kit-checkboxes-dropdown-option-min-height'
  | '--crm-ui-kit-checkboxes-dropdown-option-padding'
  | '--crm-ui-kit-checkboxes-dropdown-option-gap'
  | '--crm-ui-kit-checkboxes-dropdown-option-icon-size'
  | '--crm-ui-kit-checkboxes-dropdown-option-icon-gap'
  | '--crm-ui-kit-checkboxes-dropdown-option-label-padding-end'
  | '--crm-ui-kit-checkboxes-dropdown-option-color'
  | '--crm-ui-kit-checkboxes-dropdown-option-hover-background-color'
  | '--crm-ui-kit-checkboxes-dropdown-option-selected-background-color'
  | '--crm-ui-kit-checkboxes-dropdown-select-all-color';

export type CheckboxesDropdownThemeType = KeyType<CheckboxesDropdownThemeKey>;

export const CheckboxesDropdownPrimaryTheme: CheckboxesDropdownThemeType = {
  '--crm-ui-kit-checkboxes-dropdown-control-min-height': '36px',
  '--crm-ui-kit-checkboxes-dropdown-control-padding-block': '7px',
  '--crm-ui-kit-checkboxes-dropdown-control-padding-inline': '8px',
  '--crm-ui-kit-checkboxes-dropdown-control-gap': '8px',
  '--crm-ui-kit-checkboxes-dropdown-control-border-width': '1px',
  '--crm-ui-kit-checkboxes-dropdown-control-border-radius':
    'var(--crm-ui-kit-border-radius-default)',
  '--crm-ui-kit-checkboxes-dropdown-control-background-color':
    'var(--crm-ui-kit-palette-background-primary)',
  '--crm-ui-kit-checkboxes-dropdown-control-hover-background-color':
    'var(--crm-ui-kit-palette-background-secondary-100)',
  '--crm-ui-kit-checkboxes-dropdown-control-border-color':
    'var(--crm-ui-kit-palette-border-default)',
  '--crm-ui-kit-checkboxes-dropdown-control-focused-border-color':
    'var(--crm-ui-kit-palette-focus-visible-color)',
  '--crm-ui-kit-checkboxes-dropdown-control-invalid-border-color':
    'var(--crm-ui-kit-palette-border-error)',
  '--crm-ui-kit-checkboxes-dropdown-control-disabled-opacity': '0.5',
  '--crm-ui-kit-checkboxes-dropdown-value-color':
    'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-checkboxes-dropdown-value-font-size':
    'var(--crm-ui-kit-base-font-size)',
  '--crm-ui-kit-checkboxes-dropdown-value-line-height': '20px',
  '--crm-ui-kit-checkboxes-dropdown-value-row-gap': '8px',
  '--crm-ui-kit-checkboxes-dropdown-value-label-color':
    'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-checkboxes-dropdown-value-label-gap': '6px',
  '--crm-ui-kit-checkboxes-dropdown-arrow-color':
    'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-checkboxes-dropdown-arrow-size': '20px',
  '--crm-ui-kit-checkboxes-dropdown-spinner-color':
    'var(--crm-ui-kit-palette-spinner-border-color)',
  '--crm-ui-kit-checkboxes-dropdown-error-color':
    'var(--crm-ui-kit-palette-border-error)',
  '--crm-ui-kit-checkboxes-dropdown-error-font-size': '13px',
  '--crm-ui-kit-checkboxes-dropdown-error-line-height': '15px',
  '--crm-ui-kit-checkboxes-dropdown-error-gap': '4px',
  '--crm-ui-kit-checkboxes-dropdown-list-max-height': '300px',
  '--crm-ui-kit-checkboxes-dropdown-list-border-width': '1px',
  '--crm-ui-kit-checkboxes-dropdown-list-border-radius':
    'var(--crm-ui-kit-border-radius-default)',
  '--crm-ui-kit-checkboxes-dropdown-list-border-color':
    'var(--crm-ui-kit-palette-border-default)',
  '--crm-ui-kit-checkboxes-dropdown-list-background-color':
    'var(--crm-ui-kit-palette-background-primary)',
  '--crm-ui-kit-checkboxes-dropdown-option-min-height': '36px',
  '--crm-ui-kit-checkboxes-dropdown-option-padding': '8px',
  '--crm-ui-kit-checkboxes-dropdown-option-gap': '8px',
  '--crm-ui-kit-checkboxes-dropdown-option-icon-size': '20px',
  '--crm-ui-kit-checkboxes-dropdown-option-icon-gap': '6px',
  '--crm-ui-kit-checkboxes-dropdown-option-label-padding-end': '24px',
  '--crm-ui-kit-checkboxes-dropdown-option-color':
    'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-checkboxes-dropdown-option-hover-background-color':
    'var(--crm-ui-kit-palette-background-default)',
  '--crm-ui-kit-checkboxes-dropdown-option-selected-background-color':
    'var(--crm-ui-kit-palette-background-primary)',
  '--crm-ui-kit-checkboxes-dropdown-select-all-color':
    'var(--crm-ui-kit-palette-text-secondary-light)',
};
