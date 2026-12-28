import { BaseModalTheme } from '@ui-kit/components/BaseModal';

type KeyType<T extends string> = {
  [K in T]: string;
};

type PaywallModalThemeKey =
  | '--crm-ui-kit-paywall-modal-z-index'
  | '--crm-ui-kit-paywall-modal-overlay-left'
  | '--crm-ui-kit-paywall-modal-overlay-padding'
  | '--crm-ui-kit-paywall-modal-overlay-background-color'
  | '--crm-ui-kit-paywall-modal-width'
  | '--crm-ui-kit-paywall-modal-padding'
  | '--crm-ui-kit-paywall-modal-background-color'
  | '--crm-ui-kit-paywall-modal-border-width'
  | '--crm-ui-kit-paywall-modal-border-color'
  | '--crm-ui-kit-paywall-modal-border-radius'
  | '--crm-ui-kit-paywall-modal-box-shadow'
  | '--crm-ui-kit-paywall-modal-color'
  | '--crm-ui-kit-paywall-modal-min-height'
  | '--crm-ui-kit-paywall-modal-title-font-size'
  | '--crm-ui-kit-paywall-modal-title-line-height'
  | '--crm-ui-kit-paywall-modal-title-font-weight'
  | '--crm-ui-kit-paywall-modal-font'
  | '--crm-ui-kit-paywall-modal-font-size'
  | '--crm-ui-kit-paywall-modal-line-height'
  | '--crm-ui-kit-paywall-modal-description-spacing'
  | '--crm-ui-kit-paywall-modal-content-spacing'
  | '--crm-ui-kit-paywall-modal-footer-spacing'
  | '--crm-ui-kit-paywall-modal-actions-spacing';

export type PaywallModalThemeType = KeyType<PaywallModalThemeKey>;

export const PaywallModalSmallTheme: PaywallModalThemeType = {
  '--crm-ui-kit-paywall-modal-z-index':
    BaseModalTheme['--crm-ui-kit-base-modal-z-index'],
  '--crm-ui-kit-paywall-modal-overlay-left':
    BaseModalTheme['--crm-ui-kit-base-modal-overlay-left'],
  '--crm-ui-kit-paywall-modal-overlay-padding':
    BaseModalTheme['--crm-ui-kit-base-modal-overlay-padding'],
  '--crm-ui-kit-paywall-modal-overlay-background-color':
    BaseModalTheme['--crm-ui-kit-base-modal-overlay-background-color'],
  '--crm-ui-kit-paywall-modal-width':
    BaseModalTheme['--crm-ui-kit-base-modal-width'],
  '--crm-ui-kit-paywall-modal-padding':
    BaseModalTheme['--crm-ui-kit-base-modal-padding'],
  '--crm-ui-kit-paywall-modal-background-color':
    BaseModalTheme['--crm-ui-kit-base-modal-background-color'],
  '--crm-ui-kit-paywall-modal-border-width':
    BaseModalTheme['--crm-ui-kit-base-modal-border-width'],
  '--crm-ui-kit-paywall-modal-border-color':
    BaseModalTheme['--crm-ui-kit-base-modal-border-color'],
  '--crm-ui-kit-paywall-modal-border-radius':
    BaseModalTheme['--crm-ui-kit-base-modal-border-radius'],
  '--crm-ui-kit-paywall-modal-box-shadow':
    BaseModalTheme['--crm-ui-kit-base-modal-box-shadow'],
  '--crm-ui-kit-paywall-modal-color':
    BaseModalTheme['--crm-ui-kit-base-modal-color'],
  '--crm-ui-kit-paywall-modal-min-height': 'auto',
  '--crm-ui-kit-paywall-modal-title-font-size': '24px',
  '--crm-ui-kit-paywall-modal-title-line-height': '31px',
  '--crm-ui-kit-paywall-modal-title-font-weight': '700',
  '--crm-ui-kit-paywall-modal-font': 'PT Sans',
  '--crm-ui-kit-paywall-modal-font-size': '15px',
  '--crm-ui-kit-paywall-modal-line-height': '20px',
  '--crm-ui-kit-paywall-modal-description-spacing': '8px',
  '--crm-ui-kit-paywall-modal-content-spacing': '24px',
  '--crm-ui-kit-paywall-modal-footer-spacing': '24px',
  '--crm-ui-kit-paywall-modal-actions-spacing': '8px',
};

export const PaywallModalLargeTheme: PaywallModalThemeType = {
  ...PaywallModalSmallTheme,
  '--crm-ui-kit-paywall-modal-width': '960px',
  '--crm-ui-kit-paywall-modal-min-height': '480px',
};
