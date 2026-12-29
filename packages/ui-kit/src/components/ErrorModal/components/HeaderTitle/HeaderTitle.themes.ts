import {
  ModalHeaderTitleTheme,
  type ModalHeaderTitleThemeType,
} from '@ui-kit/components/Modal';

export type ErrorModalHeaderTitleThemeType = ModalHeaderTitleThemeType;

export const ErrorModalHeaderTitleTheme: ErrorModalHeaderTitleThemeType = {
  ...ModalHeaderTitleTheme,
  '--crm-ui-kit-modal-header-title-color': 'var(--crm-ui-kit-color-error)',
  '--crm-ui-kit-modal-header-title-text-align': 'center',
};
