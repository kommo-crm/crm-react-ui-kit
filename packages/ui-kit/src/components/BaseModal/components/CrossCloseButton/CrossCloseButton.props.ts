import { type BaseModalCrossCloseButtonThemeType } from './CrossCloseButton.themes';

export interface BaseModalCrossCloseButtonProps
  extends Omit<React.ComponentPropsWithoutRef<'button'>, 'children'> {
  /**
   * Object with CSS theme properties.
   */
  'theme': BaseModalCrossCloseButtonThemeType;
  /**
   * Name of the button for a screen reader. The kit has no translations, so it
   * comes from the consumer.
   */
  'aria-label': string;
}
