import { type ComponentPropsWithoutRef, type ReactElement } from 'react';

import { type SearchFilterProps } from '@ui-kit/components/Search';

import { type SuggestFilter } from '../../Suggest.types';

import { type SuggestFieldThemeType } from './Field.themes';

/**
 * Props of the field without the ones of the search.
 */
interface FieldBaseProps
  extends Omit<
    ComponentPropsWithoutRef<'div'>,
    'children' | 'defaultValue' | 'onChange'
  > {
  /**
   * Theme of the completion. The field inside has a theme of its own.
   */
  theme: SuggestFieldThemeType;
  /**
   * Text of the field.
   */
  value?: string;
  /**
   * Initial text of the uncontrolled field.
   *
   * @default the text of the selected option
   */
  defaultValue?: string;
  /**
   * Called with the new text when `Suggest` changes it: typing, a selection,
   * Escape and the return of the text after a refused `null`. A new `value`
   * of `Suggest` changes the text of an uncontrolled field without a call.
   */
  onChange?: (text: string) => void;
  /**
   * Number of characters from which the search starts. A shorter query keeps
   * the list closed and does not call `onSearch`. Pass `3` when the options
   * are loaded by a request.
   *
   * @default 0
   */
  minQueryLength?: number;
  /**
   * Completes the query with the rest of the highlighted option. Works in
   * a single-line field with the text at the start; has no effect in
   * a `textarea`.
   *
   * @default false
   */
  isAutocompleteEnabled?: boolean;
  /**
   * One field: `Suggest.Input`, `Suggest.InlineInput`, `Suggest.TextArea` or
   * an element of your own that passes `ref`, `value`, `onChange` with
   * the native event and the rest of the props to an `input` or a `textarea`.
   * The props of the field itself stay on it: the theme, the name, `isDisabled`.
   */
  children: ReactElement;
}

/**
 * Props of the `div` around the field. `ref`, `className` and the rest
 * of the props go to the `div`.
 *
 * `filter` gets the trimmed query on each change and returns whether an option
 * matches; a new function checks the query again: keep it with `useCallback`.
 * Without `filter` every word of the query has to be found inside its own word
 * of the option, case-insensitive and in any order. `onSearch` gets the trimmed
 * query on each change, or `searchDelay` after the last change; at once
 * on the arrows and Enter, and when the query is cleared.
 */
export type FieldProps = FieldBaseProps & SearchFilterProps<SuggestFilter>;

/**
 * Props that `Suggest.Field` passes to the field itself.
 */
export type FieldOwnProps =
  | 'value'
  | 'defaultValue'
  | 'onChange'
  | 'ref'
  | 'role'
  | 'aria-expanded'
  | 'aria-controls'
  | 'aria-activedescendant'
  | 'aria-autocomplete'
  | 'aria-haspopup';

/**
 * Prop that the fields of `Suggest` have with a default of their own.
 */
export interface PlaceholderProps {
  /**
   * Keeps the placeholder visible while the empty field has the focus.
   *
   * @default true
   */
  isPlaceholderVisibleOnFocus?: boolean;
}
