import { type ModalFooterThemeType } from './Footer.themes';

export interface ModalFooterProps
  extends React.ComponentPropsWithoutRef<'div'> {
  /**
   * Object with CSS theme properties.
   */
  theme: ModalFooterThemeType;
}
