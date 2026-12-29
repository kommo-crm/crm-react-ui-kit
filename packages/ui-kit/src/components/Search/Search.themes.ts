type KeyType<T extends string> = {
  [K in T]: string;
};

type SearchThemeKey =
  | '--crm-ui-kit-search-height'
  | '--crm-ui-kit-search-padding'
  | '--crm-ui-kit-search-spacing'
  | '--crm-ui-kit-search-background-color'
  | '--crm-ui-kit-search-border-color'
  | '--crm-ui-kit-search-border-width';

export type SearchThemeType = KeyType<SearchThemeKey>;

export const SearchPrimaryTheme: SearchThemeType = {
  '--crm-ui-kit-search-height': '36px',
  '--crm-ui-kit-search-padding': '8px',
  '--crm-ui-kit-search-spacing': '8px',
  '--crm-ui-kit-search-background-color':
    'var(--crm-ui-kit-palette-background-primary)',
  '--crm-ui-kit-search-border-color':
    'var(--crm-ui-kit-palette-border-default)',
  '--crm-ui-kit-search-border-width': '0 0 1px',
};
