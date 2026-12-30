type SuggestErrorThemeKey =
  | '--crm-ui-kit-suggest-error-min-height'
  | '--crm-ui-kit-suggest-error-padding'
  | '--crm-ui-kit-suggest-error-font'
  | '--crm-ui-kit-suggest-error-font-size'
  | '--crm-ui-kit-suggest-error-line-height'
  | '--crm-ui-kit-suggest-error-font-weight'
  | '--crm-ui-kit-suggest-error-color';

export type SuggestErrorThemeType = {
  [K in SuggestErrorThemeKey]: string;
};

export const SuggestErrorTheme: SuggestErrorThemeType = {
  '--crm-ui-kit-suggest-error-min-height': '36px',
  '--crm-ui-kit-suggest-error-padding': '0 10px',
  '--crm-ui-kit-suggest-error-font': 'PT Sans',
  '--crm-ui-kit-suggest-error-font-size': 'var(--crm-ui-kit-base-font-size)',
  '--crm-ui-kit-suggest-error-line-height': '20px',
  '--crm-ui-kit-suggest-error-font-weight': '400',
  '--crm-ui-kit-suggest-error-color':
    'var(--crm-ui-kit-palette-select-error-color)',
};
