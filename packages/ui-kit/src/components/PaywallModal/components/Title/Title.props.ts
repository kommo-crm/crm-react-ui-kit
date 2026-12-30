import { type PaywallModalTitleThemeType } from './Title.themes';

export interface PaywallModalTitleProps
  extends React.ComponentPropsWithoutRef<'h2'> {
  /**
   * Object with CSS theme properties.
   */
  theme: PaywallModalTitleThemeType;
}
