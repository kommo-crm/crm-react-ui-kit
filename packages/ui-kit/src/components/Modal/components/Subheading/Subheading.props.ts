import { type ModalSubheadingThemeType } from './Subheading.themes';

export interface ModalSubheadingProps
  extends React.ComponentPropsWithoutRef<'div'> {
  /**
   * Object with CSS theme properties.
   */
  theme: ModalSubheadingThemeType;
}
