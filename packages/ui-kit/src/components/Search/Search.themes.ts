type KeyType<T extends string> = {
  [K in T]: string;
};

type SearchThemeKey =
  | '--crm-ui-kit-search-color'
  | '--crm-ui-kit-search-placeholder-color'
  | '--crm-ui-kit-search-icon-color'
  | '--crm-ui-kit-search-clear-color'
  | '--crm-ui-kit-search-background-color'
  | '--crm-ui-kit-search-border-color'
  | '--crm-ui-kit-search-height'
  | '--crm-ui-kit-search-padding'
  | '--crm-ui-kit-search-spacing'
  | '--crm-ui-kit-search-icon-size'
  | '--crm-ui-kit-search-font'
  | '--crm-ui-kit-search-font-size'
  | '--crm-ui-kit-search-line-height'
  | '--crm-ui-kit-search-font-weight'
  | '--crm-ui-kit-search-border-width';

export type SearchThemeType = KeyType<SearchThemeKey>;

export const SearchPrimaryTheme: SearchThemeType = {
  '--crm-ui-kit-search-color': 'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-search-placeholder-color':
    'var(--crm-ui-kit-palette-text-secondary-light)',
  '--crm-ui-kit-search-icon-color':
    'var(--crm-ui-kit-palette-text-secondary-light)',
  '--crm-ui-kit-search-clear-color': 'var(--crm-ui-kit-color-curious-blue)',
  '--crm-ui-kit-search-background-color':
    'var(--crm-ui-kit-palette-background-primary)',
  '--crm-ui-kit-search-border-color':
    'var(--crm-ui-kit-palette-border-default)',
  '--crm-ui-kit-search-height': '36px',
  '--crm-ui-kit-search-padding': '8px',
  '--crm-ui-kit-search-spacing': '8px',
  '--crm-ui-kit-search-icon-size': '20px',
  '--crm-ui-kit-search-font': 'PT Sans',
  '--crm-ui-kit-search-font-size': 'var(--crm-ui-kit-base-font-size)',
  '--crm-ui-kit-search-line-height': '20px',
  '--crm-ui-kit-search-font-weight': '400',
  '--crm-ui-kit-search-border-width': '0 0 1px',
};
