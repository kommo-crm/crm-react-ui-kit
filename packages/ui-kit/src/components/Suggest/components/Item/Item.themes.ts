type SuggestItemThemeKey =
  | '--crm-ui-kit-suggest-item-padding'
  | '--crm-ui-kit-suggest-item-font'
  | '--crm-ui-kit-suggest-item-font-size'
  | '--crm-ui-kit-suggest-item-line-height'
  | '--crm-ui-kit-suggest-item-font-weight'
  | '--crm-ui-kit-suggest-item-color'
  | '--crm-ui-kit-suggest-item-hover-background-color'
  | '--crm-ui-kit-suggest-item-highlight-color'
  | '--crm-ui-kit-suggest-item-highlight-background-color';

export type SuggestItemThemeType = {
  [K in SuggestItemThemeKey]: string;
};

export const SuggestItemTheme: SuggestItemThemeType = {
  '--crm-ui-kit-suggest-item-padding': '8px 10px',
  '--crm-ui-kit-suggest-item-font': 'PT Sans',
  '--crm-ui-kit-suggest-item-font-size': 'var(--crm-ui-kit-base-font-size)',
  '--crm-ui-kit-suggest-item-line-height': '20px',
  '--crm-ui-kit-suggest-item-font-weight': '400',
  '--crm-ui-kit-suggest-item-color': 'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-suggest-item-hover-background-color':
    'var(--crm-ui-kit-palette-background-default)',
  '--crm-ui-kit-suggest-item-highlight-color': 'var(--crm-ui-kit-color-onyx)',
  '--crm-ui-kit-suggest-item-highlight-background-color':
    'var(--crm-ui-kit-color-primrose)',
};
