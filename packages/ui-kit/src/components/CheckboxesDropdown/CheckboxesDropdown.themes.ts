type KeyType<T extends string> = {
  [K in T]: string;
};

type CheckboxesDropdownThemeKey =
  | '--crm-ui-kit-checkboxes-dropdown-button-min-height'
  | '--crm-ui-kit-checkboxes-dropdown-button-padding-block'
  | '--crm-ui-kit-checkboxes-dropdown-button-padding-inline'
  | '--crm-ui-kit-checkboxes-dropdown-button-gap'
  | '--crm-ui-kit-checkboxes-dropdown-button-border-width'
  | '--crm-ui-kit-checkboxes-dropdown-button-border-radius'
  | '--crm-ui-kit-checkboxes-dropdown-button-background-color'
  | '--crm-ui-kit-checkboxes-dropdown-button-hover-background-color'
  | '--crm-ui-kit-checkboxes-dropdown-button-border-color'
  | '--crm-ui-kit-checkboxes-dropdown-button-focused-border-color'
  | '--crm-ui-kit-checkboxes-dropdown-button-invalid-border-color'
  | '--crm-ui-kit-checkboxes-dropdown-button-disabled-opacity'
  | '--crm-ui-kit-checkboxes-dropdown-value-color'
  | '--crm-ui-kit-checkboxes-dropdown-value-font-size'
  | '--crm-ui-kit-checkboxes-dropdown-value-line-height'
  | '--crm-ui-kit-checkboxes-dropdown-value-row-gap'
  | '--crm-ui-kit-checkboxes-dropdown-arrow-color'
  | '--crm-ui-kit-checkboxes-dropdown-arrow-size'
  | '--crm-ui-kit-checkboxes-dropdown-spinner-color'
  | '--crm-ui-kit-checkboxes-dropdown-list-max-height'
  | '--crm-ui-kit-checkboxes-dropdown-list-border-width'
  | '--crm-ui-kit-checkboxes-dropdown-list-border-radius'
  | '--crm-ui-kit-checkboxes-dropdown-list-border-color'
  | '--crm-ui-kit-checkboxes-dropdown-list-background-color'
  | '--crm-ui-kit-checkboxes-dropdown-item-min-height'
  | '--crm-ui-kit-checkboxes-dropdown-item-padding'
  | '--crm-ui-kit-checkboxes-dropdown-item-gap'
  | '--crm-ui-kit-checkboxes-dropdown-item-icon-size'
  | '--crm-ui-kit-checkboxes-dropdown-item-icon-gap'
  | '--crm-ui-kit-checkboxes-dropdown-item-label-padding-end'
  | '--crm-ui-kit-checkboxes-dropdown-item-color'
  | '--crm-ui-kit-checkboxes-dropdown-item-hover-background-color'
  | '--crm-ui-kit-checkboxes-dropdown-item-selected-background-color'
  | '--crm-ui-kit-checkboxes-dropdown-select-all-color';

export type CheckboxesDropdownThemeType = KeyType<CheckboxesDropdownThemeKey>;

export const CheckboxesDropdownPrimaryTheme: CheckboxesDropdownThemeType = {
  '--crm-ui-kit-checkboxes-dropdown-button-min-height': '36px',
  '--crm-ui-kit-checkboxes-dropdown-button-padding-block': '7px',
  '--crm-ui-kit-checkboxes-dropdown-button-padding-inline': '8px',
  '--crm-ui-kit-checkboxes-dropdown-button-gap': '8px',
  '--crm-ui-kit-checkboxes-dropdown-button-border-width': '1px',
  '--crm-ui-kit-checkboxes-dropdown-button-border-radius':
    'var(--crm-ui-kit-border-radius-default)',
  '--crm-ui-kit-checkboxes-dropdown-button-background-color':
    'var(--crm-ui-kit-palette-background-primary)',
  '--crm-ui-kit-checkboxes-dropdown-button-hover-background-color':
    'var(--crm-ui-kit-palette-background-secondary-100)',
  '--crm-ui-kit-checkboxes-dropdown-button-border-color':
    'var(--crm-ui-kit-palette-border-default)',
  '--crm-ui-kit-checkboxes-dropdown-button-focused-border-color':
    'var(--crm-ui-kit-palette-focus-visible-color)',
  '--crm-ui-kit-checkboxes-dropdown-button-invalid-border-color':
    'var(--crm-ui-kit-palette-border-error)',
  '--crm-ui-kit-checkboxes-dropdown-button-disabled-opacity': '0.5',
  '--crm-ui-kit-checkboxes-dropdown-value-color':
    'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-checkboxes-dropdown-value-font-size':
    'var(--crm-ui-kit-base-font-size)',
  '--crm-ui-kit-checkboxes-dropdown-value-line-height': '20px',
  '--crm-ui-kit-checkboxes-dropdown-value-row-gap': '8px',
  '--crm-ui-kit-checkboxes-dropdown-arrow-color':
    'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-checkboxes-dropdown-arrow-size': '20px',
  '--crm-ui-kit-checkboxes-dropdown-spinner-color':
    'var(--crm-ui-kit-palette-spinner-border-color)',
  '--crm-ui-kit-checkboxes-dropdown-list-max-height': '300px',
  '--crm-ui-kit-checkboxes-dropdown-list-border-width': '1px',
  '--crm-ui-kit-checkboxes-dropdown-list-border-radius':
    'var(--crm-ui-kit-border-radius-default)',
  '--crm-ui-kit-checkboxes-dropdown-list-border-color':
    'var(--crm-ui-kit-palette-border-default)',
  '--crm-ui-kit-checkboxes-dropdown-list-background-color':
    'var(--crm-ui-kit-palette-background-primary)',
  '--crm-ui-kit-checkboxes-dropdown-item-min-height': '36px',
  '--crm-ui-kit-checkboxes-dropdown-item-padding': '8px',
  '--crm-ui-kit-checkboxes-dropdown-item-gap': '8px',
  '--crm-ui-kit-checkboxes-dropdown-item-icon-size': '20px',
  '--crm-ui-kit-checkboxes-dropdown-item-icon-gap': '6px',
  '--crm-ui-kit-checkboxes-dropdown-item-label-padding-end': '24px',
  '--crm-ui-kit-checkboxes-dropdown-item-color':
    'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-checkboxes-dropdown-item-hover-background-color':
    'var(--crm-ui-kit-palette-background-default)',
  '--crm-ui-kit-checkboxes-dropdown-item-selected-background-color':
    'var(--crm-ui-kit-palette-background-primary)',
  '--crm-ui-kit-checkboxes-dropdown-select-all-color':
    'var(--crm-ui-kit-palette-text-secondary-light)',
};
