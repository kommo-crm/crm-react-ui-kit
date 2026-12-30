import {
  type TextTheme,
  TextSecondaryLightTheme,
} from '@ui-kit/components/Text';

type DataListHintThemeKey =
  | '--crm-ui-kit-data-list-hint-color'
  | '--crm-ui-kit-data-list-hint-disabled-opacity'
  | '--crm-ui-kit-data-list-hint-spacing';

export type DataListHintThemeType = {
  [K in DataListHintThemeKey]: string;
};

export const DataListHintTheme: DataListHintThemeType = {
  '--crm-ui-kit-data-list-hint-color':
    'var(--crm-ui-kit-palette-text-secondary-light)',
  '--crm-ui-kit-data-list-hint-disabled-opacity':
    'var(--crm-ui-kit-disabled-opacity)',
  '--crm-ui-kit-data-list-hint-spacing': '4px',
};

export const HintTextTheme: TextTheme = {
  ...TextSecondaryLightTheme,
  '--crm-ui-kit-text-color': 'var(--crm-ui-kit-data-list-hint-color)',
};
