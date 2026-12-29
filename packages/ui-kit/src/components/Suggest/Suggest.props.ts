import { type ReactNode } from 'react';

import { type SuggestThemeType } from './Suggest.themes';
import { type SuggestItem } from './Suggest.types';

/**
 * Props of the root, which renders no element of its own. The value, the text
 * and the opening are controlled or not independently of each other, and
 * the mode of each one is chosen on mount.
 */
export interface SuggestProps {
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
   *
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
   * Whether the list is open. An open list is on the page only when the query
   * is long enough and there is something to show. It does not move the focus
   * to the field.
   */
  isOpen?: boolean;
  /**
   * Whether the list of the uncontrolled component is open on the first render.
   *
   * @default false
   */
  isDefaultOpen?: boolean;
  /**
   * Called when the list opens or closes by itself: focus, click, typing,
   * arrows, a selection, Escape, Tab, leaving the field. Not called when
   * an open list has nothing to show.
   */
  onOpenChange?: (isOpen: boolean) => void;
  /**
   * The options are loading: the list opens with the answer, an open one keeps
   * the previous options, which cannot be selected. The fields of the kit show
   * a spinner. For the next portion render `Suggest.LoadingMore` instead.
   *
   * @default false
   */
  isLoading?: boolean;
  /**
   * `Suggest.Field` and `Suggest.List`.
   */
  children: ReactNode;
}
