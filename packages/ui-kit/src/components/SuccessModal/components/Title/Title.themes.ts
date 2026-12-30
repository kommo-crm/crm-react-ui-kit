import {
  ModalTitleTheme,
  type ModalTitleThemeType,
} from '@ui-kit/components/Modal';

export type SuccessModalTitleThemeType = ModalTitleThemeType;

export const SuccessModalTitleTheme: SuccessModalTitleThemeType = {
  ...ModalTitleTheme,
  '--crm-ui-kit-modal-title-text-align': 'center',
};
