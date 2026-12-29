import { HTMLAttributes } from 'react';

import { SelectItem } from '../../Select.types';

import { type SelectEmptyValueItemThemeType } from './EmptyValueItem.theme';
import { SelectItemThemeType } from './Item.theme';

export interface ItemProps extends HTMLAttributes<HTMLLIElement> {
  /**
   * Select element.
   */
  item: SelectItem;
  /**
   * Position of the option for the highlight. Used only directly inside
   * `Select.List`: `Select.Options` always counts the shown options itself.
   *
   * @default the place among the children of `Select.List`
   */
  index?: number;
  /**
   * Child elements.
   */
  children?: React.ReactNode;
  /**
   * Custom class for the element.
   */
  className?: string;
  /**
   * Theme of the component.
   */
  theme: SelectItemThemeType;
}

export interface EmptyValueItemProps extends Omit<ItemProps, 'theme'> {
  /**
   * Theme of the component.
   */
  theme: SelectEmptyValueItemThemeType;
}

/**
 * Props of the row that `Select.Item` and `Select.EmptyValueItem` render.
 */
export interface ItemRowProps extends Omit<ItemProps, 'theme'> {
  /**
   * Display name of the part, for the context error.
   */
  partName: string;
  /**
   * Class of the theme of the part.
   */
  themeClassName: string;
  /**
   * Classes of the part: each part reads the variables of its own theme.
   */
  styles: {
    /**
     * Class of the row itself.
     */
    row: string;
    /**
     * Class of the row with the selected value.
     */
    selected: string;
    /**
     * Class of the row highlighted by the keyboard or the pointer.
     */
    hovered: string;
  };
}
