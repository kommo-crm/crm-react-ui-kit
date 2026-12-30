type DataListItemThemeKey =
  | '--crm-ui-kit-data-list-item-min-height'
  | '--crm-ui-kit-data-list-item-term-width';

export type DataListItemThemeType = {
  [K in DataListItemThemeKey]: string;
};

export const DataListItemTheme: DataListItemThemeType = {
  '--crm-ui-kit-data-list-item-min-height': '32px',
  '--crm-ui-kit-data-list-item-term-width': '38.37%',
};
