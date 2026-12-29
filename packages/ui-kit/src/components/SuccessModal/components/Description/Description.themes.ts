import {
  ModalDescriptionTheme,
  type ModalDescriptionThemeType,
} from '@ui-kit/components/Modal';

export type SuccessModalDescriptionThemeType = ModalDescriptionThemeType;

export const SuccessModalDescriptionTheme: SuccessModalDescriptionThemeType = {
  ...ModalDescriptionTheme,
  '--crm-ui-kit-modal-description-spacing': '8px',
  '--crm-ui-kit-modal-description-text-align': 'center',
};
