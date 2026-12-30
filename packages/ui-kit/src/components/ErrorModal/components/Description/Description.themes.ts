import {
  ModalDescriptionTheme,
  type ModalDescriptionThemeType,
} from '@ui-kit/components/Modal';

export type ErrorModalDescriptionThemeType = ModalDescriptionThemeType;

export const ErrorModalDescriptionTheme: ErrorModalDescriptionThemeType = {
  ...ModalDescriptionTheme,
  '--crm-ui-kit-modal-description-spacing': '8px',
  '--crm-ui-kit-modal-description-text-align': 'center',
};
