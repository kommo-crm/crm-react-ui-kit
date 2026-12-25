import { type MutableRefObject, type RefObject } from 'react';

import { createComponentContext } from '@ui-kit/lib/react';

import { ROOT_DISPLAY_NAME } from './Suggest.parts';
import { type SuggestFilter, type SuggestItem } from './Suggest.types';

export interface SuggestListState {
  /**
   * Options that match the query, in the order of the list.
   */
  items: SuggestItem[];
  /**
   * Flag, whether `Suggest.Empty` is in the list.
   */
  hasEmpty: boolean;
  /**
   * Flag, whether `Suggest.Error` is in the list.
   */
  hasError: boolean;
}

/**
 * State of a list that shows nothing.
 */
export const EMPTY_LIST: SuggestListState = {
  items: [],
  hasEmpty: false,
  hasError: false,
};

export interface SuggestContextProps {
  /**
   * Class of the theme, for the list and the completion.
   */
  themeClassName: string;
  /**
   * Selected option; null – nothing is selected.
   */
  selected: SuggestItem | null;
  /**
   * Text of the field.
   */
  text: string;
  /**
   * Trimmed text that searches the options; '' – all options are shown.
   */
  query: string;
  /**
   * Check of the options; null – they are shown as they are.
   */
  filter: SuggestFilter | null;
  /**
   * Flag, the text is typed and not the one of the selected option.
   */
  isQuery: boolean;
  /**
   * Flag, the spinner is shown in the field: the options are loading, or
   * the query waits for `searchDelay`.
   */
  isSpinnerShown: boolean;
  /**
   * Flag, the options of the query have not come yet.
   */
  isWaiting: boolean;
  /**
   * Flag, the list is open or opens once there is something to show.
   */
  isOpen: boolean;
  /**
   * Flag, the list is on the page.
   */
  isShown: boolean;
  /**
   * Flag, the field shows the rest of the highlighted option.
   */
  isAutocompleteEnabled: boolean;
  /**
   * Flag, the options mark the text of the query.
   */
  isHighlightEnabled: boolean;
  /**
   * Position of the highlighted option among the shown ones.
   */
  activeIndex: number;
  /**
   * Options and state rows that the list has.
   */
  list: SuggestListState;
  /**
   * Id of the `ul` with the options.
   */
  listId: string;
  /**
   * Native input of the field.
   */
  inputRef: RefObject<HTMLInputElement>;
  /**
   * Panel of the list.
   */
  panelRef: RefObject<HTMLDivElement>;
  /**
   * Frame of the field, which the list is attached to; null until it renders.
   */
  frame: HTMLElement | null;
  /**
   * Sets the frame of the field.
   */
  setFrame: (frame: HTMLElement | null) => void;
  /**
   * Icon or spinner that `InlineInput` renders next to its frame; `null` for
   * `Input`, which renders it inside.
   */
  after: HTMLElement | null;
  /**
   * Remembers the icon or the spinner.
   */
  setAfter: (after: HTMLElement | null) => void;
  /**
   * Flag, the last press belongs to the list or to an element that its content
   * renders elsewhere: the click after it is not a click outside.
   */
  isListPressRef: MutableRefObject<boolean>;
  /**
   * Flag, the focus goes from the list back to the field: it does not open
   * the list.
   */
  isFocusReturnRef: MutableRefObject<boolean>;
  /**
   * Scrolls the list to an option; null – the list is closed.
   */
  scrollToOptionRef: MutableRefObject<((index: number) => void) | null>;
  /**
   * Stores the options and the state rows of the list.
   */
  setList: (list: SuggestListState) => void;
  /**
   * Highlights an option.
   */
  setActiveIndex: (index: number) => void;
  /**
   * Moves the focus from the list to the field.
   */
  returnFocus: () => void;
  /**
   * Opens the list, once there is something to show.
   */
  open: () => void;
  /**
   * Closes the list and keeps the text.
   */
  close: () => void;
  /**
   * Handles a text typed by the user.
   */
  type: (text: string) => void;
  /**
   * Selects an option by its position.
   */
  select: (index: number) => void;
  /**
   * Closes the list and brings the text of the selected option back.
   */
  cancel: () => void;
  /**
   * Ends the edit: a text that was not selected leaves nothing selected.
   */
  settle: () => void;
  /**
   * Closes the list and ends the edit.
   */
  leave: () => void;
  /**
   * Sends a pending query to `onSearch`. Returns whether the options of it
   * come later, so the key that sent it does nothing more.
   */
  sendPending: () => boolean;
}

/**
 * Returns the id of an option for `aria-activedescendant`.
 */
export const getOptionId = (listId: string, index: number) =>
  `${listId}-option-${index}`;

export const [SuggestProvider, useSuggestContext] =
  createComponentContext<SuggestContextProps>(ROOT_DISPLAY_NAME);
