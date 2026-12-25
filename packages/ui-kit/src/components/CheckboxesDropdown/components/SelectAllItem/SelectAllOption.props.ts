import { type OptionProps } from '../Option';

/**
 * Texts of the select all row.
 */
export interface SelectAllOptionLabels {
  /**
   * Text when no option is selected: a click selects every option.
   */
  selectAll: string;
  /**
   * Text when some or all options are selected: a click clears
   * the selection.
   */
  selectNone: string;
}

/**
 * Props of the text of the select all row. `ref`, `className` and the rest
 * of the props go to the `span`.
 */
export interface SelectAllOptionProps extends Omit<OptionProps, 'children'> {
  /**
   * Texts for the states of the selection.
   */
  labels: SelectAllOptionLabels;
}
