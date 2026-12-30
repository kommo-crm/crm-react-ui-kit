import { type ModalTitleThemeType } from './Title.themes';

export interface ModalTitleProps extends React.ComponentPropsWithoutRef<'h2'> {
  /**
   * Object with CSS theme properties.
   */
  theme: ModalTitleThemeType;
}
