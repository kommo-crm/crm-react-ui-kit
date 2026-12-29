type SuggestGroupTitleThemeKey =
  | '--crm-ui-kit-suggest-group-title-height'
  | '--crm-ui-kit-suggest-group-title-padding'
  | '--crm-ui-kit-suggest-group-title-font'
  | '--crm-ui-kit-suggest-group-title-font-size'
  | '--crm-ui-kit-suggest-group-title-line-height'
  | '--crm-ui-kit-suggest-group-title-font-weight'
  | '--crm-ui-kit-suggest-group-title-letter-spacing'
  | '--crm-ui-kit-suggest-group-title-color'
  | '--crm-ui-kit-suggest-group-title-background-color'
  | '--crm-ui-kit-suggest-group-title-hover-overlay-color';

export type SuggestGroupTitleThemeType = {
  [K in SuggestGroupTitleThemeKey]: string;
};

export const SuggestGroupTitleTheme: SuggestGroupTitleThemeType = {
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
};
