import type React from 'react';

import { type ValueLabels } from '../../utils/createValueDescriber';

import { type CheckboxesDropdownValueThemeType } from './Value.themes';

/**
 * Props of the value. `ref`, `className` and the rest of the props go
 * to the native `button` that opens the list; its click area covers
 * the whole border of `CheckboxesDropdown.Button`.
 */
export interface ValueProps
  extends Omit<React.ComponentPropsWithoutRef<'button'>, 'children'> {
  /**
   * Theme of the text and of the focus line over the border
   * of `CheckboxesDropdown.Button`.
   */
  theme: CheckboxesDropdownValueThemeType;
  /**
   * Texts of the value: `none` with no option selected, `all` with every
   * option of a complete list selected, `more` after the shown options.
   */
  labels: ValueLabels;
  /**
   * How many selected options are shown in a column before the text
   * about the rest. A number below 1 shows one option.
   * @default 5
   */
  maxVisibleValues?: number;
}
