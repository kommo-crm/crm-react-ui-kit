import { type BaseModalCloseCrossButtonThemeType } from './CloseCrossButton.themes';

export interface BaseModalCloseCrossButtonProps
  extends Omit<React.ComponentPropsWithoutRef<'button'>, 'children'> {
  /**
   * Object with CSS theme properties.
   */
  'theme': BaseModalCloseCrossButtonThemeType;
  /**
   * Name of the button for a screen reader. The kit has no translations, so it
   * comes from the consumer.
   */
  'aria-label': string;
}
