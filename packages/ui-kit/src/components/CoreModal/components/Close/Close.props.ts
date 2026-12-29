export interface CoreModalCloseProps
  extends React.ComponentPropsWithoutRef<'button'> {
  /**
   * Renders the single child element instead of its own one.
   * @default false
   */
  asChild?: boolean;
}
