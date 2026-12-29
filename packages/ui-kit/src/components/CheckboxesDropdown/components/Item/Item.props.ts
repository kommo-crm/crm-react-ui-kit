import type React from 'react';

import { type SelectItem } from '@ui-kit/components/Select/Select.types';

import { type CheckboxesDropdownItemThemeType } from './Item.themes';

/**
 * Props of an option. `ref`, `className` and the rest of the props go
 * to the `li`.
 */
export interface ItemProps
  extends Omit<React.ComponentPropsWithoutRef<'li'>, 'children'> {
  /**
   * Theme of the row and of the spacing after its checkbox.
   */
  theme: CheckboxesDropdownItemThemeType;
  /**
   * The option.
   */
  item: SelectItem;
  /**
   * Content of the row: `CheckboxesDropdown.Checkbox`,
   * `CheckboxesDropdown.Icon`, `CheckboxesDropdown.Option` or own fields.
   * The row grows to fit it and sets no spacing inside own content. Clicks
   * and keys inside fields, buttons and links of it do not toggle the option.
   */
  children: React.ReactNode;
}
