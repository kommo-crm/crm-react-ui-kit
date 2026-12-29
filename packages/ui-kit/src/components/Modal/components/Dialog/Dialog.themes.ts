import {
  BaseModalDialogTheme,
  type BaseModalDialogThemeType,
} from '@ui-kit/components/BaseModal';

type ModalDialogThemeKey =
  | '--crm-ui-kit-modal-dialog-font'
  | '--crm-ui-kit-modal-dialog-font-size'
  | '--crm-ui-kit-modal-dialog-line-height';

export type ModalDialogThemeType = BaseModalDialogThemeType & {
  [K in ModalDialogThemeKey]: string;
};

export const ModalDialogSmallTheme: ModalDialogThemeType = {
  ...BaseModalDialogTheme,
  '--crm-ui-kit-modal-dialog-font': '"PT Sans", Arial, sans-serif',
  '--crm-ui-kit-modal-dialog-font-size': '15px',
  '--crm-ui-kit-modal-dialog-line-height': '20px',
};

export const ModalDialogMediumTheme: ModalDialogThemeType = {
  ...ModalDialogSmallTheme,
  '--crm-ui-kit-base-modal-dialog-width': '760px',
};

export const ModalDialogLargeTheme: ModalDialogThemeType = {
  ...ModalDialogSmallTheme,
  '--crm-ui-kit-base-modal-dialog-width': '960px',
};
