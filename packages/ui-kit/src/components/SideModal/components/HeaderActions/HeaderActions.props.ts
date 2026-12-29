import { type SideModalHeaderActionsThemeType } from './HeaderActions.themes';

export interface SideModalHeaderActionsProps
  extends React.ComponentPropsWithoutRef<'div'> {
  /**
   * Object with CSS theme properties.
   */
  theme: SideModalHeaderActionsThemeType;
}
