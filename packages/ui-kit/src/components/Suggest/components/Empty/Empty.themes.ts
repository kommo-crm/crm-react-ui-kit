type SuggestEmptyThemeKey =
  | '--crm-ui-kit-suggest-empty-min-height'
  | '--crm-ui-kit-suggest-empty-padding'
  | '--crm-ui-kit-suggest-empty-font'
  | '--crm-ui-kit-suggest-empty-font-size'
  | '--crm-ui-kit-suggest-empty-line-height'
  | '--crm-ui-kit-suggest-empty-font-weight'
  | '--crm-ui-kit-suggest-empty-color';

export type SuggestEmptyThemeType = {
  [K in SuggestEmptyThemeKey]: string;
};

export const SuggestEmptyTheme: SuggestEmptyThemeType = {
  '--crm-ui-kit-suggest-empty-min-height': '36px',
  '--crm-ui-kit-suggest-empty-padding': '0 10px',
  '--crm-ui-kit-suggest-empty-font': 'PT Sans',
  '--crm-ui-kit-suggest-empty-font-size': 'var(--crm-ui-kit-base-font-size)',
  '--crm-ui-kit-suggest-empty-line-height': '20px',
  '--crm-ui-kit-suggest-empty-font-weight': '400',
  '--crm-ui-kit-suggest-empty-color': 'var(--crm-ui-kit-palette-text-primary)',
};
