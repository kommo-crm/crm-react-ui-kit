import { type ModalDescriptionThemeType } from './Description.themes';

export interface ModalDescriptionProps
  extends React.ComponentPropsWithoutRef<'div'> {
  /**
   * Object with CSS theme properties.
   */
  theme: ModalDescriptionThemeType;
}
