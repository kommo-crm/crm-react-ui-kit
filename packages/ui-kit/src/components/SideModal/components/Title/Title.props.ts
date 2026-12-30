import { type SideModalTitleThemeType } from './Title.themes';

export interface SideModalTitleProps
  extends React.ComponentPropsWithoutRef<'h2'> {
  /**
   * Object with CSS theme properties.
   */
  theme: SideModalTitleThemeType;
}
