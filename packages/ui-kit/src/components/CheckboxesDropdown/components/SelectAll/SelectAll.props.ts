import type React from 'react';

import { type CheckboxesDropdownSelection } from '../../CheckboxesDropdown.types';

export interface SelectAllState {
  /**
   * How many of the passed options are selected.
   */
  selection: CheckboxesDropdownSelection;
}

/**
 * Props of the select all row. `ref`, `className` and the rest of the props
 * go to the `li`.
 */
export interface SelectAllProps
  extends Omit<React.ComponentPropsWithoutRef<'li'>, 'children'> {
  /**
   * Renders the row: usually `CheckboxesDropdown.CheckboxSelectAll` and
   * `CheckboxesDropdown.Option` with a text for none and for some or all.
   */
  children: (state: SelectAllState) => React.ReactNode;
}
