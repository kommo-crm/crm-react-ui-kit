import {
  ModalTitleTheme,
  type ModalTitleThemeType,
} from '@ui-kit/components/Modal';

export type ErrorModalTitleThemeType = ModalTitleThemeType;

export const ErrorModalTitleTheme: ErrorModalTitleThemeType = {
  ...ModalTitleTheme,
  '--crm-ui-kit-modal-title-color': 'var(--crm-ui-kit-color-error)',
  '--crm-ui-kit-modal-title-text-align': 'center',
};
