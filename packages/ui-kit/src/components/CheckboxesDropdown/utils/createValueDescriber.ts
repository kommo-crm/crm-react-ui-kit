import type React from 'react';

import {
  getSelectItemTitle,
  type SelectItem,
} from '@ui-kit/components/Select/Select.types';

import { type CheckboxesDropdownSelection } from '../CheckboxesDropdown.types';

export interface ValueLabels {
  /**
   * Text when no option is selected. In a filter it usually means
   * no restriction: pass the name of the filter, not "None selected".
   */
  none: React.ReactNode;
  /**
   * Text when every option of a complete list is selected.
   */
  all: React.ReactNode;
  /**
   * Text after the shown options; gets the number of the hidden ones.
   */
  more: (count: number) => React.ReactNode;
}

export interface ValueRow {
  /**
   * Text of the row.
   */
  text: React.ReactNode;
  /**
   * Native tooltip of the row; undefined – none.
   */
  title?: string;
}

/**
 * Returns the function that turns the selection into rows of the value:
 * one row for none and for all, otherwise the selected options up to
 * `maxVisibleValues` and a row about the rest. A limit below 1 shows
 * one option.
 */
export const createValueDescriber = (
  labels: ValueLabels,
  maxVisibleValues: number
) => {
  const visibleCount = Math.max(1, Math.floor(maxVisibleValues) || 1);

  return (
    value: SelectItem[],
    selection: CheckboxesDropdownSelection
  ): ValueRow[] => {
    if (selection === 'none') {
      return [{ text: labels.none }];
    }

    if (selection === 'all') {
      return [{ text: labels.all }];
    }

    const rows: ValueRow[] = value
      .slice(0, visibleCount)
      .map((item) => ({ text: item.option, title: getSelectItemTitle(item) }));
    const hiddenCount = value.length - rows.length;

    if (hiddenCount > 0) {
      rows.push({ text: labels.more(hiddenCount) });
    }

    return rows;
  };
};
