import { type ModalFooterActionsThemeType } from './FooterActions.themes';

export interface ModalFooterActionsProps
  extends React.ComponentPropsWithoutRef<'div'> {
  /**
   * Object with CSS theme properties.
   */
  theme: ModalFooterActionsThemeType;
}
