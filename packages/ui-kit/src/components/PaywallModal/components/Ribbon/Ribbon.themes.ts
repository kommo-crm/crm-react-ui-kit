import {
  RibbonPrimaryTheme,
  type RibbonTheme,
} from '@ui-kit/components/Ribbon';

type PaywallModalRibbonThemeKey = '--crm-ui-kit-paywall-modal-ribbon-z-index';

export type PaywallModalRibbonThemeType = RibbonTheme & {
  [K in PaywallModalRibbonThemeKey]: string;
};

export const PaywallModalRibbonTheme: PaywallModalRibbonThemeType = {
  ...RibbonPrimaryTheme,
  /**
   * Above the media, which comes later in the markup.
   */
  '--crm-ui-kit-paywall-modal-ribbon-z-index': '1',
};
