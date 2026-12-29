import { type SideModalFooterActionsThemeType } from './FooterActions.themes';

export interface SideModalFooterActionsProps
  extends React.ComponentPropsWithoutRef<'div'> {
  /**
   * Object with CSS theme properties.
   */
  theme: SideModalFooterActionsThemeType;
}
