import {
  ModalHeaderTitleTheme,
  type ModalHeaderTitleThemeType,
} from '@ui-kit/components/Modal';

export type SuccessModalHeaderTitleThemeType = ModalHeaderTitleThemeType;

export const SuccessModalHeaderTitleTheme: SuccessModalHeaderTitleThemeType = {
  ...ModalHeaderTitleTheme,
  '--crm-ui-kit-modal-header-title-text-align': 'center',
};
