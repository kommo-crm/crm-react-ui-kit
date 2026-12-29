import { type SideModalHeaderThemeType } from './Header.themes';

export interface SideModalHeaderProps
  extends React.ComponentPropsWithoutRef<'div'> {
  /**
   * Object with CSS theme properties.
   */
  theme: SideModalHeaderThemeType;
}
