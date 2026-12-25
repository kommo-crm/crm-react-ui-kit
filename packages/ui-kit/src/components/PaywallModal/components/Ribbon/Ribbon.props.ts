/**
 * `className`, `ref` and the rest go to the root element of the ribbon.
 */
export interface PaywallModalRibbonProps
  extends Omit<React.ComponentPropsWithoutRef<'div'>, 'children'> {
  /**
   * Text of the ribbon.
   */
  label: string;
}
