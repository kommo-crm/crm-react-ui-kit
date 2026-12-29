import { type PaywallModalHeaderTitleThemeType } from './HeaderTitle.themes';

export interface PaywallModalHeaderTitleProps
  extends React.ComponentPropsWithoutRef<'h2'> {
  /**
   * Object with CSS theme properties.
   */
  theme: PaywallModalHeaderTitleThemeType;
}
