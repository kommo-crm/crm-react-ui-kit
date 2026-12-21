import { type SearchProps } from '@ui-kit/components/Search';

import { type SelectFilter } from '../../Select.types';

/**
 * Props of the search field of Select. `className`, `ref` and the rest
 * of the props go to the root `div` of the field.
 */
export interface SelectSearchProps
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
  /**
   * Creates the check of the options for a query: gets the trimmed query once
   * per query and returns whether an option matches. A new function checks
   * the applied query again: keep it with `useCallback`. By default every
   * word of the query has to be found inside its own word of the option,
   * case-insensitive and in any order. `null` shows the options as they are,
   * for options found elsewhere, e.g. on a server. Select.EmptyValueItem is
   * hidden in every mode while the applied query is non-empty.
   * @default createDefaultFilter
   */
  filter?: SelectFilter | null;
  /**
   * Callback with the query when Select applies it: 150 ms after the last
   * key; at once on the arrows, Enter and the clear button and when the query
   * becomes empty; with an empty string when the list closes with a query.
   * Options are filtered at the same moment. Use it to load the options found
   * on a server.
   */
  onSearch?: (query: string) => void;
}
