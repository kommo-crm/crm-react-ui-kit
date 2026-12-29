import {
  BaseModalDialogTheme,
  type BaseModalDialogThemeType,
} from '@ui-kit/components/BaseModal';

type PaywallModalDialogThemeKey =
  | '--crm-ui-kit-paywall-modal-dialog-min-height'
  | '--crm-ui-kit-paywall-modal-dialog-display'
  | '--crm-ui-kit-paywall-modal-dialog-flex-direction'
  | '--crm-ui-kit-paywall-modal-dialog-font'
  | '--crm-ui-kit-paywall-modal-dialog-font-size'
  | '--crm-ui-kit-paywall-modal-dialog-line-height'
  | '--crm-ui-kit-paywall-modal-dialog-body-display'
  | '--crm-ui-kit-paywall-modal-dialog-body-flex'
  | '--crm-ui-kit-paywall-modal-dialog-body-flex-direction'
  | '--crm-ui-kit-paywall-modal-dialog-body-padding'
  | '--crm-ui-kit-paywall-modal-dialog-body-with-aside-content-padding';

export type PaywallModalDialogThemeType = BaseModalDialogThemeType & {
  [K in PaywallModalDialogThemeKey]: string;
};

export const PaywallModalDialogSmallTheme: PaywallModalDialogThemeType = {
  ...BaseModalDialogTheme,
  /**
   * The padding is in the body: there its percentages are counted from the
   * window, not from the screen.
   */
  '--crm-ui-kit-base-modal-dialog-padding': '0',
  '--crm-ui-kit-paywall-modal-dialog-min-height': 'auto',
  '--crm-ui-kit-paywall-modal-dialog-display': 'flex',
  '--crm-ui-kit-paywall-modal-dialog-flex-direction': 'column',
  '--crm-ui-kit-paywall-modal-dialog-font': '"PT Sans", Arial, sans-serif',
  '--crm-ui-kit-paywall-modal-dialog-font-size': '15px',
  '--crm-ui-kit-paywall-modal-dialog-line-height': '20px',
  '--crm-ui-kit-paywall-modal-dialog-body-display': 'flex',
  '--crm-ui-kit-paywall-modal-dialog-body-flex': '1 1 auto',
  '--crm-ui-kit-paywall-modal-dialog-body-flex-direction': 'column',
  '--crm-ui-kit-paywall-modal-dialog-body-padding': '32px',
  /**
   * Room for the media: the width of `PaywallModalAsideContentTheme`.
   */
  '--crm-ui-kit-paywall-modal-dialog-body-with-aside-content-padding':
    '32px calc(50% + 32px) 32px 32px',
};

export const PaywallModalDialogLargeTheme: PaywallModalDialogThemeType = {
  ...PaywallModalDialogSmallTheme,
  '--crm-ui-kit-base-modal-dialog-width': '960px',
  '--crm-ui-kit-paywall-modal-dialog-min-height': '480px',
};
