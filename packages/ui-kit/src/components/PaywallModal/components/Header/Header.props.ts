import { type PaywallModalHeaderThemeType } from './Header.themes';

export interface PaywallModalHeaderProps
  extends React.ComponentPropsWithoutRef<'div'> {
  /**
   * Object with CSS theme properties.
   */
  theme: PaywallModalHeaderThemeType;
}
