import { type SideModalCloseCrossButtonThemeType } from './CloseCrossButton.themes';

export interface SideModalCloseCrossButtonProps
  extends Omit<React.ComponentPropsWithoutRef<'button'>, 'children'> {
  /**
   * Object with CSS theme properties.
   */
  'theme': SideModalCloseCrossButtonThemeType;
  /**
   * Name of the button for a screen reader. The kit has no translations, so it
   * comes from the consumer.
   */
  'aria-label': string;
}
