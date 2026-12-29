type SuggestLoadingMoreThemeKey =
  | '--crm-ui-kit-suggest-loading-more-min-height'
  | '--crm-ui-kit-suggest-loading-more-padding'
  | '--crm-ui-kit-suggest-loading-more-font'
  | '--crm-ui-kit-suggest-loading-more-font-size'
  | '--crm-ui-kit-suggest-loading-more-line-height'
  | '--crm-ui-kit-suggest-loading-more-font-weight'
  | '--crm-ui-kit-suggest-loading-more-color';

export type SuggestLoadingMoreThemeType = {
  [K in SuggestLoadingMoreThemeKey]: string;
};

export const SuggestLoadingMoreTheme: SuggestLoadingMoreThemeType = {
  '--crm-ui-kit-suggest-loading-more-min-height': '36px',
  '--crm-ui-kit-suggest-loading-more-padding': '0 10px',
  '--crm-ui-kit-suggest-loading-more-font': 'PT Sans',
  '--crm-ui-kit-suggest-loading-more-font-size':
    'var(--crm-ui-kit-base-font-size)',
  '--crm-ui-kit-suggest-loading-more-line-height': '20px',
  '--crm-ui-kit-suggest-loading-more-font-weight': '400',
  '--crm-ui-kit-suggest-loading-more-color':
    'var(--crm-ui-kit-palette-text-primary)',
};
