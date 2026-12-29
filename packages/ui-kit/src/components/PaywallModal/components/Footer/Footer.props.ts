import { type PaywallModalFooterThemeType } from './Footer.themes';

export interface PaywallModalFooterProps
  extends React.ComponentPropsWithoutRef<'div'> {
  /**
   * Object with CSS theme properties.
   */
  theme: PaywallModalFooterThemeType;
}
