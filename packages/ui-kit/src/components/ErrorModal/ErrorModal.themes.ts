import { ModalSmallTheme, type ModalThemeType } from '@ui-kit/components/Modal';

export const ErrorModalTheme: ModalThemeType = {
  ...ModalSmallTheme,
  '--crm-ui-kit-modal-title-color': 'var(--crm-ui-kit-color-error)',
};
