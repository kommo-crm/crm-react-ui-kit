import type React from 'react';

import { type SelectItem } from '@ui-kit/components/Select/Select.types';

import { type CheckboxesDropdownSelection } from '../../CheckboxesDropdown.types';

export interface ValueState {
  /**
   * How many of the passed options are selected.
   */
  selection: CheckboxesDropdownSelection;
  /**
   * Selected options in the order of selection.
   */
  value: SelectItem[];
}

/**
 * Props of the value. `ref`, `className` and the rest of the props go
 * to the outer `span`.
 */
export interface ValueProps
  extends Omit<React.ComponentPropsWithoutRef<'span'>, 'children'> {
  /**
   * Text before the value, e.g. `Cities:`. With a column of values it stays
   * in the first row.
   */
  label?: React.ReactNode;
  /**
   * Renders the text of the selection, e.g. a text for none and for all
   * and `CheckboxesDropdown.ValueList` for some.
   */
  children: (state: ValueState) => React.ReactNode;
}
