import { type ModalHeaderActionsThemeType } from './HeaderActions.themes';

export interface ModalHeaderActionsProps
  extends React.ComponentPropsWithoutRef<'div'> {
  /**
   * Object with CSS theme properties.
   */
  theme: ModalHeaderActionsThemeType;
}
