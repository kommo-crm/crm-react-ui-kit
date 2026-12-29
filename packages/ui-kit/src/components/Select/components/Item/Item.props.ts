import { HTMLAttributes } from 'react';

import { SelectItem } from '../../Select.types';

import {
  type SelectEmptyValueItemThemeType,
  SelectItemThemeType,
} from './Item.theme';

export interface ItemProps extends HTMLAttributes<HTMLLIElement> {
  /**
   * Select element.
   */
  item: SelectItem;
  /**
   * Position of the option for the highlight. By default the kit takes it from
   * the order of the options. Used only directly inside `Select.List`:
   * `Select.Options` always counts the shown options itself.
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
   * Theme of the component: SelectEmptyValueItemTheme.
   */
  theme: SelectEmptyValueItemThemeType;
}
