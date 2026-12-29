import { type PaywallModalDescriptionThemeType } from './Description.themes';

export interface PaywallModalDescriptionProps
  extends React.ComponentPropsWithoutRef<'div'> {
  /**
   * Object with CSS theme properties.
   */
  theme: PaywallModalDescriptionThemeType;
}
