type KeyType<T extends string> = {
  [K in T]: string;
};

type SearchInputThemeKey =
  | '--crm-ui-kit-search-input-color'
  | '--crm-ui-kit-search-input-placeholder-color'
  | '--crm-ui-kit-search-input-font'
  | '--crm-ui-kit-search-input-font-size'
  | '--crm-ui-kit-search-input-line-height'
  | '--crm-ui-kit-search-input-font-weight';

export type SearchInputThemeType = KeyType<SearchInputThemeKey>;

export const SearchInputTheme: SearchInputThemeType = {
  '--crm-ui-kit-search-input-color': 'var(--crm-ui-kit-palette-text-primary)',
  '--crm-ui-kit-search-input-placeholder-color':
    'var(--crm-ui-kit-palette-text-secondary-light)',
  '--crm-ui-kit-search-input-font': 'PT Sans',
  '--crm-ui-kit-search-input-font-size': 'var(--crm-ui-kit-base-font-size)',
  '--crm-ui-kit-search-input-line-height': '20px',
  '--crm-ui-kit-search-input-font-weight': '400',
};
