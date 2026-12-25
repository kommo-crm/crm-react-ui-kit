import {
  type SearchFilterProps,
  type SearchProps,
} from '@ui-kit/components/Search';

import { type SelectFilter } from '../../Select.types';

/**
 * Props of the search field of Select without the props of the search.
 */
interface SelectSearchFieldProps
  extends Omit<
    SearchProps,
    'value' | 'defaultValue' | 'onChange' | 'inputRef' | 'inputAriaProps'
  > {
  /**
   * Query, for the controlled mode. Without it the query is empty at each
   * opening.
   */
  value?: string;
  /**
   * Callback on a change of the query: typing, the clear button, and closing
   * of the list with a query, which calls it with an empty string. It is
   * called in both modes.
   */
  onChange?: (value: string) => void;
}

/**
 * Props of the search field of Select. `className`, `ref` and the rest
 * of the props go to the root `div` of the field.
 *
 * `filter` gets the trimmed query on each change, with no pause, and
 * returns whether an option matches; a new function checks the query again:
 * keep it with `useCallback`. Without `filter` every word of the query has
 * to be found inside its own word of the option, case-insensitive and in
 * any order. `onSearch` gets the trimmed query on each change, or
 * `searchDelay` after the last change; at once on the arrows and Enter, and
 * with an empty string when the query is cleared or the list closes with
 * a query. With `filter={null}` Select.Loading is shown during that pause.
 * Select.EmptyValueItem is hidden while the query is not empty.
 */
export type SelectSearchProps = SelectSearchFieldProps &
  SearchFilterProps<SelectFilter>;
