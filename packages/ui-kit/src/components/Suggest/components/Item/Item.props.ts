import { type ComponentPropsWithoutRef } from 'react';

import { type SuggestItem } from '../../Suggest.types';

import { type SuggestItemThemeType } from './Item.themes';

/**
 * Props of an option, a direct child of `Suggest.List` or `Suggest.Group`.
 * `ref`, `className` and the rest of the props go to the `li`.
 */
export interface ItemProps
  extends Omit<
    ComponentPropsWithoutRef<'li'>,
    'children' | 'id' | 'role' | 'aria-selected'
  > {
  /**
   * Theme of the option and of the marked part of its text.
   */
  theme: SuggestItemThemeType;
  /**
   * Option: its value and text.
   */
  item: SuggestItem;
}
