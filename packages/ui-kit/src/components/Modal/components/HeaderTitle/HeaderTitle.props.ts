import { type ModalHeaderTitleThemeType } from './HeaderTitle.themes';

export interface ModalHeaderTitleProps
  extends React.ComponentPropsWithoutRef<'h2'> {
  /**
   * Object with CSS theme properties.
   */
  theme: ModalHeaderTitleThemeType;
}
