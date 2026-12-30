import {
  type TextTheme,
  TextSecondaryLightTheme,
} from '@ui-kit/components/Text';

type DataListTermThemeKey =
  | '--crm-ui-kit-data-list-term-color'
  | '--crm-ui-kit-data-list-term-disabled-opacity'
  | '--crm-ui-kit-data-list-term-line-height'
  | '--crm-ui-kit-data-list-term-spacing';

export type DataListTermThemeType = {
  [K in DataListTermThemeKey]: string;
};

export const DataListTermTheme: DataListTermThemeType = {
  '--crm-ui-kit-data-list-term-color':
    'var(--crm-ui-kit-palette-text-secondary-light)',
  '--crm-ui-kit-data-list-term-disabled-opacity':
    'var(--crm-ui-kit-disabled-opacity)',
  '--crm-ui-kit-data-list-term-line-height': '32px',
  '--crm-ui-kit-data-list-term-spacing': '15px',
};

export const TermTextTheme: TextTheme = {
  ...TextSecondaryLightTheme,
  '--crm-ui-kit-text-color': 'var(--crm-ui-kit-data-list-term-color)',
  '--crm-ui-kit-text-size-l-line-height':
    'var(--crm-ui-kit-data-list-term-line-height)',
};
