import { type PaywallModalRibbonThemeType } from './Ribbon.themes';

/**
 * `className`, `ref` and the rest go to the root element of the ribbon.
 */
export interface PaywallModalRibbonProps
  extends React.ComponentPropsWithoutRef<'div'> {
  /**
   * Object with CSS theme properties.
   */
  theme: PaywallModalRibbonThemeType;
}
