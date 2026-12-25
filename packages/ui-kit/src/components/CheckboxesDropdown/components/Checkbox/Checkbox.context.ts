import { createContext } from 'react';

export interface RowCheckboxState {
  /**
   * Flag, whether the checkbox of the row is checked.
   */
  isChecked: boolean;
  /**
   * Flag, whether the row shows a part of the selection: the checkbox
   * shows a dash.
   */
  isIndeterminate: boolean;
}

/**
 * State of the row a checkbox stands in; null outside a row.
 */
export const RowCheckboxContext = createContext<RowCheckboxState | null>(null);
