import {
  ModalFooterActionsTheme,
  type ModalFooterActionsThemeType,
} from '@ui-kit/components/Modal';

export type SuccessModalFooterActionsThemeType = ModalFooterActionsThemeType;

export const SuccessModalFooterActionsTheme: SuccessModalFooterActionsThemeType =
  {
    ...ModalFooterActionsTheme,
    '--crm-ui-kit-modal-footer-actions-justify-content': 'center',
  };
