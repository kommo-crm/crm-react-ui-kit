import { type SelectItem } from '@ui-kit/components/Select/Select.types';

import { type CheckboxesDropdownSelection } from '../CheckboxesDropdown.types';

/**
 * Returns how many of the passed options are selected. Selected values that
 * are not among the options make the selection partial only while some
 * option is not selected. An incomplete list is never selected in full:
 * more options may exist outside it.
 */
export const getSelection = (
  selectedValues: ReadonlySet<SelectItem['value']>,
  items: SelectItem[],
  isComplete: boolean
): CheckboxesDropdownSelection => {
  if (selectedValues.size === 0) {
    return 'none';
  }

  if (
    isComplete &&
    items.length > 0 &&
    items.every(({ value }) => selectedValues.has(value))
  ) {
    return 'all';
  }

  return 'some';
};
