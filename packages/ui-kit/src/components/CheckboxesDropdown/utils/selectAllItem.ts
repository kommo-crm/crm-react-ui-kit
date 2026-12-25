import { type SelectItem } from '@ui-kit/components/Select/Select.types';

/**
 * Value of the select all row among the options of the Select options part.
 */
export const SELECT_ALL_VALUE = '@@crm-ui-kit-checkboxes-dropdown-select-all';

/**
 * Item of the select all row: it is navigated and chosen like an option.
 */
export const SELECT_ALL_ITEM: SelectItem = {
  value: SELECT_ALL_VALUE,
  option: '',
};
