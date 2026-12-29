import { type PaywallModalContentThemeType } from './Content.themes';

export interface PaywallModalContentProps
  extends React.ComponentPropsWithoutRef<'div'> {
  /**
   * Object with CSS theme properties.
   */
  theme: PaywallModalContentThemeType;
}
