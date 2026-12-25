import { type ComponentPropsWithoutRef } from 'react';

import { type SuggestItem } from '../../Suggest.types';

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
   * Option: its value and text.
   */
  item: SuggestItem;
}
