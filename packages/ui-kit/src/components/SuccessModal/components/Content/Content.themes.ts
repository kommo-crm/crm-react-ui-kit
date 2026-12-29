import {
  ModalContentTheme,
  type ModalContentThemeType,
} from '@ui-kit/components/Modal';

type SuccessModalContentThemeKey =
  | '--crm-ui-kit-success-modal-content-icon-width'
  | '--crm-ui-kit-success-modal-content-icon-height'
  | '--crm-ui-kit-success-modal-content-icon-margin'
  | '--crm-ui-kit-success-modal-content-icon-color'
  | '--crm-ui-kit-success-modal-content-icon-display';

export type SuccessModalContentThemeType = ModalContentThemeType & {
  [K in SuccessModalContentThemeKey]: string;
};

export const SuccessModalContentTheme: SuccessModalContentThemeType = {
  ...ModalContentTheme,
  /**
   * Only the cross stands above the content, and it is outside of the flow.
   */
  '--crm-ui-kit-modal-content-spacing': '0px',
  '--crm-ui-kit-modal-content-padding': '0 16px',
  '--crm-ui-kit-modal-content-text-align': 'center',
  '--crm-ui-kit-success-modal-content-icon-width': '68px',
  '--crm-ui-kit-success-modal-content-icon-height': '44px',
  '--crm-ui-kit-success-modal-content-icon-margin': '0 auto 16px',
  '--crm-ui-kit-success-modal-content-icon-color':
    'var(--crm-ui-kit-palette-modal-success-icon-color)',
  '--crm-ui-kit-success-modal-content-icon-display': 'block',
};
