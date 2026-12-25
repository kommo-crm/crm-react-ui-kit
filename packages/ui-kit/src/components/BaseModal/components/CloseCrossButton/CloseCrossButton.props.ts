export interface BaseModalCloseCrossButtonProps
  extends Omit<React.ComponentPropsWithoutRef<'button'>, 'children'> {
  /**
   * The kit has no translations, so the label comes from the consumer.
   */
  'aria-label': string;
}
