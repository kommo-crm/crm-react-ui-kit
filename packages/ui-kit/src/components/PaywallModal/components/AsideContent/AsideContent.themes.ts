type PaywallModalAsideContentThemeKey =
  | '--crm-ui-kit-paywall-modal-aside-content-background'
  | '--crm-ui-kit-paywall-modal-aside-content-border-width'
  | '--crm-ui-kit-paywall-modal-aside-content-border-style'
  | '--crm-ui-kit-paywall-modal-aside-content-border-color'
  | '--crm-ui-kit-paywall-modal-aside-content-border-radius'
  | '--crm-ui-kit-paywall-modal-aside-content-padding'
  | '--crm-ui-kit-paywall-modal-aside-content-width'
  | '--crm-ui-kit-paywall-modal-aside-content-position'
  | '--crm-ui-kit-paywall-modal-aside-content-top'
  | '--crm-ui-kit-paywall-modal-aside-content-right'
  | '--crm-ui-kit-paywall-modal-aside-content-bottom'
  | '--crm-ui-kit-paywall-modal-aside-content-box-sizing'
  | '--crm-ui-kit-paywall-modal-aside-content-overflow';

export type PaywallModalAsideContentThemeType = {
  [K in PaywallModalAsideContentThemeKey]: string;
};

export const PaywallModalAsideContentTheme: PaywallModalAsideContentThemeType =
  {
    '--crm-ui-kit-paywall-modal-aside-content-background': 'transparent',
    '--crm-ui-kit-paywall-modal-aside-content-border-width': '0',
    '--crm-ui-kit-paywall-modal-aside-content-border-style': 'solid',
    '--crm-ui-kit-paywall-modal-aside-content-border-color': 'transparent',
    /**
     * The media lies inside of the border of the window: 1px of
     * `PaywallModalDialogSmallTheme`.
     */
    '--crm-ui-kit-paywall-modal-aside-content-border-radius':
      '0 calc(var(--crm-ui-kit-border-radius-default) - 1px) calc(var(--crm-ui-kit-border-radius-default) - 1px) 0',
    '--crm-ui-kit-paywall-modal-aside-content-padding': '0',
    '--crm-ui-kit-paywall-modal-aside-content-width': '50%',
    '--crm-ui-kit-paywall-modal-aside-content-position': 'absolute',
    '--crm-ui-kit-paywall-modal-aside-content-top': '0',
    '--crm-ui-kit-paywall-modal-aside-content-right': '0',
    '--crm-ui-kit-paywall-modal-aside-content-bottom': '0',
    '--crm-ui-kit-paywall-modal-aside-content-box-sizing': 'border-box',
    '--crm-ui-kit-paywall-modal-aside-content-overflow': 'hidden',
  };
