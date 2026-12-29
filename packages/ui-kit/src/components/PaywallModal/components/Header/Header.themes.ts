type PaywallModalHeaderThemeKey =
  | '--crm-ui-kit-paywall-modal-header-under-ribbon-padding-right'
  | '--crm-ui-kit-paywall-modal-header-background'
  | '--crm-ui-kit-paywall-modal-header-border-width'
  | '--crm-ui-kit-paywall-modal-header-border-style'
  | '--crm-ui-kit-paywall-modal-header-border-color'
  | '--crm-ui-kit-paywall-modal-header-border-radius'
  | '--crm-ui-kit-paywall-modal-header-padding'
  | '--crm-ui-kit-paywall-modal-header-min-width';

export type PaywallModalHeaderThemeType = {
  [K in PaywallModalHeaderThemeKey]: string;
};

export const PaywallModalHeaderTheme: PaywallModalHeaderThemeType = {
  /**
   * The ribbon cuts the corner of the window at 86px. The title starts one padding
   * below the top, so it has to end two paddings before the right edge.
   */
  '--crm-ui-kit-paywall-modal-header-under-ribbon-padding-right': '32px',
  '--crm-ui-kit-paywall-modal-header-background': 'transparent',
  '--crm-ui-kit-paywall-modal-header-border-width': '0',
  '--crm-ui-kit-paywall-modal-header-border-style': 'solid',
  '--crm-ui-kit-paywall-modal-header-border-color': 'transparent',
  '--crm-ui-kit-paywall-modal-header-border-radius': '0',
  '--crm-ui-kit-paywall-modal-header-padding': '0',
  '--crm-ui-kit-paywall-modal-header-min-width': '0',
};
