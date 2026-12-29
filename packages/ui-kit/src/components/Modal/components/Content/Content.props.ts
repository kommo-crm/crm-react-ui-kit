import { type ModalContentThemeType } from './Content.themes';

export interface ModalContentProps
  extends React.ComponentPropsWithoutRef<'div'> {
  /**
   * Object with CSS theme properties.
   */
  theme: ModalContentThemeType;
}
