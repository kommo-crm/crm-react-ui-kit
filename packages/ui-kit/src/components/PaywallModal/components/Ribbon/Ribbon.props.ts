import { type PaywallModalRibbonThemeType } from './Ribbon.themes';

/**
 * `className`, `ref` and the rest go to the root element of the ribbon.
 */
export interface PaywallModalRibbonProps
  extends Omit<React.ComponentPropsWithoutRef<'div'>, 'children'> {
  /**
   * Object with CSS theme properties.
   */
  theme: PaywallModalRibbonThemeType;
  /**
   * Text of the ribbon.
   */
  label: string;
}
