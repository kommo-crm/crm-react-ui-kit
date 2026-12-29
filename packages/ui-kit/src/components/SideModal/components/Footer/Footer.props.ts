import { type SideModalFooterThemeType } from './Footer.themes';

export interface SideModalFooterProps
  extends React.ComponentPropsWithoutRef<'div'> {
  /**
   * Object with CSS theme properties.
   */
  theme: SideModalFooterThemeType;
}
