import { type SideModalContentThemeType } from './Content.themes';

/**
 * `ref`, `className` and the rest go to the block with the content. The element
 * that scrolls is around it and belongs to the part.
 */
export interface SideModalContentProps
  extends React.ComponentPropsWithoutRef<'div'> {
  /**
   * Object with CSS theme properties.
   */
  theme: SideModalContentThemeType;
}
