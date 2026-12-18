import {
  type TextTheme,
  TextSecondaryLightTheme,
} from '@ui-kit/components/Text';

export const HintTextTheme: TextTheme = {
  ...TextSecondaryLightTheme,
  '--crm-ui-kit-text-color': 'var(--crm-ui-kit-data-list-hint-color)',
};
