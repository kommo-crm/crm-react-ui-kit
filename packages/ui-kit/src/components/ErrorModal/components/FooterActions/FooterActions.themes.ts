import {
  ModalFooterActionsTheme,
  type ModalFooterActionsThemeType,
} from '@ui-kit/components/Modal';

export type ErrorModalFooterActionsThemeType = ModalFooterActionsThemeType;

export const ErrorModalFooterActionsTheme: ErrorModalFooterActionsThemeType = {
  ...ModalFooterActionsTheme,
  '--crm-ui-kit-modal-footer-actions-justify-content': 'center',
};
