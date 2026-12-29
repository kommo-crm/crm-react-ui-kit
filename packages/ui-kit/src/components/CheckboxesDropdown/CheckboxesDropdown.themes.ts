import { type DropdownListThemeType } from '@ui-kit/components/DropdownList';

type KeyType<T extends string> = {
  [K in T]: string;
};

type CheckboxesDropdownThemeKey =
  | '--crm-ui-kit-checkboxes-dropdown-button-min-height'
  | '--crm-ui-kit-checkboxes-dropdown-button-padding'
  | '--crm-ui-kit-checkboxes-dropdown-button-spacing'
  | '--crm-ui-kit-checkboxes-dropdown-button-border-width'
  | '--crm-ui-kit-checkboxes-dropdown-button-border-radius'
  | '--crm-ui-kit-checkboxes-dropdown-button-background-color'
  | '--crm-ui-kit-checkboxes-dropdown-button-hover-background-color'
  | '--crm-ui-kit-checkboxes-dropdown-button-border-color'
  | '--crm-ui-kit-checkboxes-dropdown-value-focus-visible-border-color'
  | '--crm-ui-kit-checkboxes-dropdown-invalid-button-border-color'
  | '--crm-ui-kit-checkboxes-dropdown-disabled-button-opacity'
  | '--crm-ui-kit-checkboxes-dropdown-value-color'
  | '--crm-ui-kit-checkboxes-dropdown-value-font-size'
  | '--crm-ui-kit-checkboxes-dropdown-value-line-height'
  | '--crm-ui-kit-checkboxes-dropdown-value-spacing'
  | '--crm-ui-kit-checkboxes-dropdown-arrow-color'
  | '--crm-ui-kit-checkboxes-dropdown-arrow-size'
  | '--crm-ui-kit-checkboxes-dropdown-loading-arrow-color'
  | '--crm-ui-kit-checkboxes-dropdown-list-max-height'
  | '--crm-ui-kit-checkboxes-dropdown-list-border-width'
  | '--crm-ui-kit-checkboxes-dropdown-list-border-radius'
  | '--crm-ui-kit-checkboxes-dropdown-list-border-color'
  | '--crm-ui-kit-checkboxes-dropdown-list-background-color'
  | '--crm-ui-kit-checkboxes-dropdown-list-z-index'
  | '--crm-ui-kit-checkboxes-dropdown-item-min-height'
  | '--crm-ui-kit-checkboxes-dropdown-item-padding'
  | '--crm-ui-kit-checkboxes-dropdown-item-spacing'
  | '--crm-ui-kit-checkboxes-dropdown-icon-size'
  | '--crm-ui-kit-checkboxes-dropdown-icon-spacing'
  | '--crm-ui-kit-checkboxes-dropdown-item-padding-inline-end'
  | '--crm-ui-kit-checkboxes-dropdown-item-color'
  | '--crm-ui-kit-checkboxes-dropdown-item-hover-background-color'
  | '--crm-ui-kit-checkboxes-dropdown-item-background-color'
  | '--crm-ui-kit-checkboxes-dropdown-select-all-item-color';

export type CheckboxesDropdownThemeType = KeyType<CheckboxesDropdownThemeKey>;

export const CheckboxesDropdownPrimaryTheme: CheckboxesDropdownThemeType = {
  '--crm-ui-kit-checkboxes-dropdown-button-min-height': '36px',
  '--crm-ui-kit-checkboxes-dropdown-button-padding': '7px 8px',
  '--crm-ui-kit-checkboxes-dropdown-button-spacing': '8px',
  '--crm-ui-kit-checkboxes-dropdown-button-border-width': '1px',
  '--crm-ui-kit-checkboxes-dropdown-button-border-radius':
    'var(--crm-ui-kit-border-radius-default)',
  '--crm-ui-kit-checkboxes-dropdown-button-background-color':
    'var(--crm-ui-kit-palette-background-primary)',
  '--crm-ui-kit-checkboxes-dropdown-button-hover-background-color':
    'var(--crm-ui-kit-palette-background-secondary-100)',
  '--crm-ui-kit-checkboxes-dropdown-button-border-color':
    'var(--crm-ui-kit-palette-border-default)',
  '--crm-ui-kit-checkboxes-dropdown-value-focus-visible-border-color':
    'var(--crm-ui-kit-palette-focus-visible-color)',
  '--crm-ui-kit-checkboxes-dropdown-invalid-button-border-color':
    'var(--crm-ui-kit-palette-border-error)',
  '--crm-ui-kit-checkboxes-dropdown-disabled-button-opacity': '0.5',
  '--crm-ui-kit-checkboxes-dropdown-value-color':
    'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-checkboxes-dropdown-value-font-size':
    'var(--crm-ui-kit-base-font-size)',
  '--crm-ui-kit-checkboxes-dropdown-value-line-height': '20px',
  '--crm-ui-kit-checkboxes-dropdown-value-spacing': '8px',
  '--crm-ui-kit-checkboxes-dropdown-arrow-color':
    'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-checkboxes-dropdown-arrow-size': '20px',
  '--crm-ui-kit-checkboxes-dropdown-loading-arrow-color':
    'var(--crm-ui-kit-palette-spinner-border-color)',
  '--crm-ui-kit-checkboxes-dropdown-list-max-height': '300px',
  '--crm-ui-kit-checkboxes-dropdown-list-border-width': '1px',
  '--crm-ui-kit-checkboxes-dropdown-list-border-radius':
    'var(--crm-ui-kit-border-radius-default)',
  '--crm-ui-kit-checkboxes-dropdown-list-border-color':
    'var(--crm-ui-kit-palette-border-default)',
  '--crm-ui-kit-checkboxes-dropdown-list-background-color':
    'var(--crm-ui-kit-palette-background-primary)',
  '--crm-ui-kit-checkboxes-dropdown-list-z-index': '1000',
  '--crm-ui-kit-checkboxes-dropdown-item-min-height': '36px',
  '--crm-ui-kit-checkboxes-dropdown-item-padding': '8px',
  '--crm-ui-kit-checkboxes-dropdown-item-spacing': '8px',
  '--crm-ui-kit-checkboxes-dropdown-icon-size': '20px',
  '--crm-ui-kit-checkboxes-dropdown-icon-spacing': '6px',
  '--crm-ui-kit-checkboxes-dropdown-item-padding-inline-end': '32px',
  '--crm-ui-kit-checkboxes-dropdown-item-color':
    'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-checkboxes-dropdown-item-hover-background-color':
    'var(--crm-ui-kit-palette-background-default)',
  '--crm-ui-kit-checkboxes-dropdown-item-background-color':
    'var(--crm-ui-kit-palette-background-primary)',
  '--crm-ui-kit-checkboxes-dropdown-select-all-item-color':
    'var(--crm-ui-kit-palette-text-secondary-light)',
};

/**
 * Theme of the inner `DropdownList` panel: it reads only its own variables, so
 * they get the values of the dropdown theme.
 */
export const CheckboxesDropdownListTheme: DropdownListThemeType = {
  '--crm-ui-kit-list-top': '0px',
  '--crm-ui-kit-list-left': '0px',
  '--crm-ui-kit-list-width':
    'calc(100% - 2 * var(--crm-ui-kit-checkboxes-dropdown-list-border-width))',
  '--crm-ui-kit-list-max-height':
    'calc(var(--crm-ui-kit-checkboxes-dropdown-list-max-height) - 2 * var(--crm-ui-kit-checkboxes-dropdown-list-border-width))',
  '--crm-ui-kit-list-padding-right': '0px',
  '--crm-ui-kit-list-margin-right': '0px',
  '--crm-ui-kit-list-border-width':
    'var(--crm-ui-kit-checkboxes-dropdown-list-border-width)',
  '--crm-ui-kit-list-border-style': 'solid',
  '--crm-ui-kit-list-border-color':
    'var(--crm-ui-kit-checkboxes-dropdown-list-border-color)',
  '--crm-ui-kit-list-border-radius':
    'var(--crm-ui-kit-checkboxes-dropdown-list-border-radius)',
  '--crm-ui-kit-list-background-color':
    'var(--crm-ui-kit-checkboxes-dropdown-list-background-color)',
  '--crm-ui-kit-list-color': 'var(--crm-ui-kit-checkboxes-dropdown-item-color)',
  '--crm-ui-kit-list-outline': 'none',
  '--crm-ui-kit-list-z-index':
    'var(--crm-ui-kit-checkboxes-dropdown-list-z-index)',
};
