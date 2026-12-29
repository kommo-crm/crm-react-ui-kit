type KeyType<T extends string> = {
  [K in T]: string;
};

type SearchIconThemeKey =
  | '--crm-ui-kit-search-icon-size'
  | '--crm-ui-kit-search-icon-color';

export type SearchIconThemeType = KeyType<SearchIconThemeKey>;

export const SearchIconTheme: SearchIconThemeType = {
  '--crm-ui-kit-search-icon-size': '20px',
  '--crm-ui-kit-search-icon-color':
    'var(--crm-ui-kit-palette-text-secondary-light)',
};
