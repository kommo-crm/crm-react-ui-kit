type PaywallModalImageThemeKey =
  | '--crm-ui-kit-paywall-modal-image-background'
  | '--crm-ui-kit-paywall-modal-image-border-width'
  | '--crm-ui-kit-paywall-modal-image-border-style'
  | '--crm-ui-kit-paywall-modal-image-border-color'
  | '--crm-ui-kit-paywall-modal-image-border-radius'
  | '--crm-ui-kit-paywall-modal-image-padding'
  | '--crm-ui-kit-paywall-modal-image-width'
  | '--crm-ui-kit-paywall-modal-image-position'
  | '--crm-ui-kit-paywall-modal-image-top'
  | '--crm-ui-kit-paywall-modal-image-right'
  | '--crm-ui-kit-paywall-modal-image-bottom'
  | '--crm-ui-kit-paywall-modal-image-box-sizing'
  | '--crm-ui-kit-paywall-modal-image-overflow';

export type PaywallModalImageThemeType = {
  [K in PaywallModalImageThemeKey]: string;
};

export const PaywallModalImageTheme: PaywallModalImageThemeType = {
  '--crm-ui-kit-paywall-modal-image-background': 'transparent',
  '--crm-ui-kit-paywall-modal-image-border-width': '0',
  '--crm-ui-kit-paywall-modal-image-border-style': 'solid',
  '--crm-ui-kit-paywall-modal-image-border-color': 'transparent',
  /**
   * The media lies inside of the border of the window: 1px of
   * `PaywallModalDialogSmallTheme`.
   */
  '--crm-ui-kit-paywall-modal-image-border-radius':
    '0 calc(var(--crm-ui-kit-border-radius-default) - 1px) calc(var(--crm-ui-kit-border-radius-default) - 1px) 0',
  '--crm-ui-kit-paywall-modal-image-padding': '0',
  '--crm-ui-kit-paywall-modal-image-width': '50%',
  '--crm-ui-kit-paywall-modal-image-position': 'absolute',
  '--crm-ui-kit-paywall-modal-image-top': '0',
  '--crm-ui-kit-paywall-modal-image-right': '0',
  '--crm-ui-kit-paywall-modal-image-bottom': '0',
  '--crm-ui-kit-paywall-modal-image-box-sizing': 'border-box',
  '--crm-ui-kit-paywall-modal-image-overflow': 'hidden',
};
