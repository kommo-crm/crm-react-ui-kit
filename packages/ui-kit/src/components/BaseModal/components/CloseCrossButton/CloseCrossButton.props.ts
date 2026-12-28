export interface BaseModalCloseCrossButtonProps
  extends Omit<React.ComponentPropsWithoutRef<'button'>, 'children'> {
  /**
   * Name of the button for a screen reader. The kit has no translations, so it
   * comes from the consumer.
   */
  'aria-label': string;
}
