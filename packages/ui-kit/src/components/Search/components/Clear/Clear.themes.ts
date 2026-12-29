type KeyType<T extends string> = {
  [K in T]: string;
};

type SearchClearThemeKey =
  | '--crm-ui-kit-search-clear-size'
  | '--crm-ui-kit-search-clear-color';

export type SearchClearThemeType = KeyType<SearchClearThemeKey>;

export const SearchClearTheme: SearchClearThemeType = {
  '--crm-ui-kit-search-clear-size': '20px',
  '--crm-ui-kit-search-clear-color': 'var(--crm-ui-kit-color-curious-blue)',
};
