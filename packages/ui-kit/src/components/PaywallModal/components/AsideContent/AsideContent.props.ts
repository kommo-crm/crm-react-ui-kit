import { type PaywallModalAsideContentThemeType } from './AsideContent.themes';

export interface PaywallModalAsideContentProps
  extends React.ComponentPropsWithoutRef<'div'> {
  /**
   * Object with CSS theme properties.
   */
  theme: PaywallModalAsideContentThemeType;
}
