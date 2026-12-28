import type React from 'react';

import { type SelectItem } from '@ui-kit/components/Select/Select.types';

/**
 * Props of an option. `ref`, `className` and the rest of the props go
 * to the `li`.
 */
export interface ItemProps
  extends Omit<React.ComponentPropsWithoutRef<'li'>, 'children'> {
  /**
   * The option.
   */
  item: SelectItem;
  /**
   * Content of the row: `CheckboxesDropdown.Checkbox`,
   * `CheckboxesDropdown.Icon`, `CheckboxesDropdown.Option` or own fields.
   * The row grows to fit it. Clicks and keys inside fields, buttons and
   * links of it do not toggle the option.
   */
  children: React.ReactNode;
}
