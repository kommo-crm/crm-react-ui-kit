import { type SideModalHeaderTitleThemeType } from './HeaderTitle.themes';

export interface SideModalHeaderTitleProps
  extends React.ComponentPropsWithoutRef<'h2'> {
  /**
   * Object with CSS theme properties.
   */
  theme: SideModalHeaderTitleThemeType;
}
