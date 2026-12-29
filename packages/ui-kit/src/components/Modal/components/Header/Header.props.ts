import { type ModalHeaderThemeType } from './Header.themes';

export interface ModalHeaderProps
  extends React.ComponentPropsWithoutRef<'div'> {
  /**
   * Object with CSS theme properties.
   */
  theme: ModalHeaderThemeType;
}
