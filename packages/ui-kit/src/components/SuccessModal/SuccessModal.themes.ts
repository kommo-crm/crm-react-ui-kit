import { ModalSmallTheme, type ModalThemeType } from '@ui-kit/components/Modal';

type SuccessModalThemeKey =
  | '--crm-ui-kit-success-modal-content-padding'
  | '--crm-ui-kit-success-modal-icon-spacing'
  | '--crm-ui-kit-success-modal-icon-color';

export type SuccessModalThemeType = ModalThemeType & {
  [K in SuccessModalThemeKey]: string;
};

export const SuccessModalTheme: SuccessModalThemeType = {
  ...ModalSmallTheme,
  '--crm-ui-kit-modal-description-spacing': '8px',
  '--crm-ui-kit-success-modal-content-padding': '0 16px',
  '--crm-ui-kit-success-modal-icon-spacing': '16px',
  '--crm-ui-kit-success-modal-icon-color':
    'var(--crm-ui-kit-palette-modal-success-icon-color)',
};
