import { HTMLAttributes } from 'react';

import { SelectItem } from '../../Select.types';

import { SelectItemThemeType } from './Item.theme';

export interface ItemProps extends HTMLAttributes<HTMLLIElement> {
  /**
   * Select element.
   */
  item: SelectItem;
  /**
   * @deprecated Has no effect: Select counts the index by the position
   * of the option among the shown options.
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
