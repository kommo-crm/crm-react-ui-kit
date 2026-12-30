import { type PaywallModalImageThemeType } from './Image.themes';

export interface PaywallModalImageProps
  extends React.ComponentPropsWithoutRef<'div'> {
  /**
   * Object with CSS theme properties.
   */
  theme: PaywallModalImageThemeType;
}
