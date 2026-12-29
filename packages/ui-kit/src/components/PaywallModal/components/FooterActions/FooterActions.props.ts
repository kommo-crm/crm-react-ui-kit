import { type PaywallModalFooterActionsThemeType } from './FooterActions.themes';

export interface PaywallModalFooterActionsProps
  extends React.ComponentPropsWithoutRef<'div'> {
  /**
   * Object with CSS theme properties.
   */
  theme: PaywallModalFooterActionsThemeType;
}
