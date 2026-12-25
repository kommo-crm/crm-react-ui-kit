import type React from 'react';

/**
 * Props of the select all row. `ref`, `className` and the rest of the props
 * go to the `li`.
 */
export interface SelectAllItemProps
  extends React.ComponentPropsWithoutRef<'li'> {
  /**
   * Usually `CheckboxesDropdown.CheckboxSelectAll` and
   * `CheckboxesDropdown.SelectAllOption`.
   */
  children: React.ReactNode;
}
