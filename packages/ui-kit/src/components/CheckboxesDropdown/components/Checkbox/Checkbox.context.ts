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
  /**
   * Class of the checkbox with the spacing after it: the value is
   * in the theme of the row.
   */
  className: string;
}

/**
 * State of the row a checkbox stands in; null outside a row.
 */
export const RowCheckboxContext = createContext<RowCheckboxState | null>(null);
