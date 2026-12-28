import { type ReactNode } from 'react';

import { type SearchFilterProps } from '@ui-kit/components/Search';

import { type SuggestThemeType } from './Suggest.themes';
import { type SuggestFilter, type SuggestItem } from './Suggest.types';

interface SuggestBaseProps {
  /**
   * Theme of the list and of the completion in the field. The field has
   * a theme of its own.
   */
  theme: SuggestThemeType;
  /**
   * Selected option, `null` when nothing is selected. The field shows its text.
   */
  value?: SuggestItem | null;
  /**
   * Initially selected option of the uncontrolled component.
   * @default null
   */
  defaultValue?: SuggestItem | null;
  /**
   * Called when an option is selected, and with `null` when the user changes
   * the text of a selected option and leaves the field. Keep the value on `null`
   * when a selection is required: the field shows its text again.
   */
  onChange?: (item: SuggestItem | null) => void;
  /**
   * Text of the field.
   */
  inputValue?: string;
  /**
   * Initial text of the uncontrolled field. Defaults to the text of the value.
   */
  defaultInputValue?: string;
  /**
   * Called when `Suggest` changes the text: typing, selecting an option, Escape
   * and the return of the text after a refused `null`. A new `value` changes
   * the text of an uncontrolled field without a call.
   */
  onInputValueChange?: (text: string) => void;
  /**
   * Number of characters from which the search starts. A shorter query keeps
   * the list closed and does not call `onSearch`. Pass `3` when the options
   * are loaded by a request.
   * @default 0
   */
  minQueryLength?: number;
  /**
   * Shows a spinner at the end of the field. The list opens when the options
   * are loaded. With `filter={null}` the spinner also shows while the query
   * waits for `searchDelay`, before the request starts.
   * @default false
   */
  isLoading?: boolean;
  /**
   * Completes the query in the field with the rest of the highlighted option.
   * @default false
   */
  isAutocompleteEnabled?: boolean;
  /**
   * Marks the part of an option that matches the query.
   * @default false
   */
  isHighlightEnabled?: boolean;
  /**
   * Field and list.
   */
  children: ReactNode;
}

/**
 * `filter` gets the trimmed query on each change, with no pause, and returns
 * the check of one option; a new function checks the query again: keep it with
 * `useCallback`. Without `filter` every word of the query has to be found
 * inside its own word of the option, case-insensitive and in any order.
 * `onSearch` gets the trimmed query on each change, or `searchDelay` after
 * the last change; at once on the arrows and Enter, and when the query becomes
 * empty. A query shorter than `minQueryLength` is not sent. `searchDelay` has
 * no effect without `onSearch`: for a search on a server pass a pause,
 * e.g. `300`. With `filter={null}` the field shows a spinner during that pause.
 */
export type SuggestProps = SuggestBaseProps & SearchFilterProps<SuggestFilter>;
