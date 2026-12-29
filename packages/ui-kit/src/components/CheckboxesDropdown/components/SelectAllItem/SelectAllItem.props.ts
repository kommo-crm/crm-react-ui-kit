import type React from 'react';

import { type CheckboxesDropdownSelectAllItemThemeType } from './SelectAllItem.themes';

/**
 * Props of the select all row. `ref`, `className` and the rest of the props
 * go to the `li`.
 */
export interface SelectAllItemProps
  extends React.ComponentPropsWithoutRef<'li'> {
  /**
   * Theme of the row and of the spacing after its checkbox.
   */
  theme: CheckboxesDropdownSelectAllItemThemeType;
  /**
   * Usually `CheckboxesDropdown.CheckboxSelectAll` and
   * `CheckboxesDropdown.SelectAllOption`.
   */
  children: React.ReactNode;
}
