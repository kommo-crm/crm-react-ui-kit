import {
  ModalHeaderTheme,
  type ModalHeaderThemeType,
} from '@ui-kit/components/Modal';

export type ErrorModalHeaderThemeType = ModalHeaderThemeType;

export const ErrorModalHeaderTheme: ErrorModalHeaderThemeType = {
  ...ModalHeaderTheme,
  '--crm-ui-kit-modal-header-padding': '0 8px',
  '--crm-ui-kit-modal-header-with-cross-close-button-padding-right': '8px',
};
