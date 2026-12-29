import {
  type TextTheme,
  TextSecondaryLightTheme,
} from '@ui-kit/components/Text';

export const TermTextTheme: TextTheme = {
  ...TextSecondaryLightTheme,
  '--crm-ui-kit-text-color': 'var(--crm-ui-kit-data-list-term-color)',
};
