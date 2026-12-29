type SuggestThemeKey =
  | '--crm-ui-kit-suggest-autocomplete-color'
  | '--crm-ui-kit-suggest-spinner-spacing'
  | '--crm-ui-kit-suggest-list-spacing'
  | '--crm-ui-kit-suggest-list-max-height'
  | '--crm-ui-kit-suggest-list-border-width'
  | '--crm-ui-kit-suggest-list-border-color'
  | '--crm-ui-kit-suggest-list-border-radius'
  | '--crm-ui-kit-suggest-list-background-color'
  | '--crm-ui-kit-suggest-list-box-shadow'
  | '--crm-ui-kit-suggest-list-z-index'
  | '--crm-ui-kit-suggest-item-padding'
  | '--crm-ui-kit-suggest-item-font'
  | '--crm-ui-kit-suggest-item-font-size'
  | '--crm-ui-kit-suggest-item-line-height'
  | '--crm-ui-kit-suggest-item-font-weight'
  | '--crm-ui-kit-suggest-item-color'
  | '--crm-ui-kit-suggest-item-hover-background-color'
  | '--crm-ui-kit-suggest-highlight-color'
  | '--crm-ui-kit-suggest-highlight-background-color'
  | '--crm-ui-kit-suggest-group-title-height'
  | '--crm-ui-kit-suggest-group-title-padding'
  | '--crm-ui-kit-suggest-group-title-font'
  | '--crm-ui-kit-suggest-group-title-font-size'
  | '--crm-ui-kit-suggest-group-title-line-height'
  | '--crm-ui-kit-suggest-group-title-font-weight'
  | '--crm-ui-kit-suggest-group-title-letter-spacing'
  | '--crm-ui-kit-suggest-group-title-color'
  | '--crm-ui-kit-suggest-group-title-background-color'
  | '--crm-ui-kit-suggest-group-title-hover-overlay-color'
  | '--crm-ui-kit-suggest-status-min-height'
  | '--crm-ui-kit-suggest-status-padding'
  | '--crm-ui-kit-suggest-status-error-color';

export type SuggestThemeType = {
  [K in SuggestThemeKey]: string;
};

export const SuggestPrimaryTheme: SuggestThemeType = {
  '--crm-ui-kit-suggest-autocomplete-color':
    'var(--crm-ui-kit-palette-placeholder-primary)',
  '--crm-ui-kit-suggest-spinner-spacing': '8px',
  '--crm-ui-kit-suggest-list-spacing': '2px',
  '--crm-ui-kit-suggest-list-max-height': '298px',
  '--crm-ui-kit-suggest-list-border-width': '1px',
  '--crm-ui-kit-suggest-list-border-color':
    'var(--crm-ui-kit-palette-border-default)',
  '--crm-ui-kit-suggest-list-border-radius': '4px',
  '--crm-ui-kit-suggest-list-background-color':
    'var(--crm-ui-kit-palette-background-primary)',
  '--crm-ui-kit-suggest-list-box-shadow': '0 14px 24px 1px rgba(0, 0, 0, 0.1)',
  '--crm-ui-kit-suggest-list-z-index': '1000',
  '--crm-ui-kit-suggest-item-padding': '8px 10px',
  '--crm-ui-kit-suggest-item-font': 'PT Sans',
  '--crm-ui-kit-suggest-item-font-size': 'var(--crm-ui-kit-base-font-size)',
  '--crm-ui-kit-suggest-item-line-height': '20px',
  '--crm-ui-kit-suggest-item-font-weight': '400',
  '--crm-ui-kit-suggest-item-color': 'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-suggest-item-hover-background-color':
    'var(--crm-ui-kit-palette-background-default)',
  '--crm-ui-kit-suggest-highlight-color': 'var(--crm-ui-kit-color-onyx)',
  '--crm-ui-kit-suggest-highlight-background-color':
    'var(--crm-ui-kit-color-primrose)',
  '--crm-ui-kit-suggest-group-title-height': '36px',
  '--crm-ui-kit-suggest-group-title-padding': '0 10px',
  '--crm-ui-kit-suggest-group-title-font': 'PT Sans Caption',
  '--crm-ui-kit-suggest-group-title-font-size': '12px',
  '--crm-ui-kit-suggest-group-title-line-height': '15px',
  '--crm-ui-kit-suggest-group-title-font-weight': '700',
  '--crm-ui-kit-suggest-group-title-letter-spacing': '1px',
  '--crm-ui-kit-suggest-group-title-color': 'var(--crm-ui-kit-color-onyx)',
  '--crm-ui-kit-suggest-group-title-background-color':
    'var(--crm-ui-kit-color-pale-cornflower-blue)',
  '--crm-ui-kit-suggest-group-title-hover-overlay-color':
    'var(--crm-ui-kit-color-platinum-translucent)',
  '--crm-ui-kit-suggest-status-min-height': '36px',
  '--crm-ui-kit-suggest-status-padding': '0 10px',
  '--crm-ui-kit-suggest-status-error-color':
    'var(--crm-ui-kit-palette-select-error-color)',
};
