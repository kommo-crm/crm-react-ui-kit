import { type MutableRefObject, type RefObject } from 'react';

import { createComponentContext } from '@ui-kit/lib/react';
import { noop } from '@ui-kit/utils';

import { ROOT_DISPLAY_NAME } from './Suggest.parts';
import {
  type SuggestFieldElement,
  type SuggestFilter,
  type SuggestItem,
} from './Suggest.types';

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

/**
 * What the field tells the list.
 */
export interface SuggestFieldState {
  /**
   * Trimmed text that searches the options; '' – all options are shown.
   */
  query: string;
  /**
   * Check of the options; null – they are shown as they are.
   */
  filter: SuggestFilter | null;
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
   * Element that the list stands under; null until the field renders.
   */
  frame: HTMLElement | null;
  /**
   * Icon or spinner that `Suggest.InlineInput` renders next to its frame;
   * null for the other fields.
   */
  after: HTMLElement | null;
  /**
   * Selects an option by its position.
   */
  select: (index: number) => void;
  /**
   * Closes the list as Escape does.
   */
  cancel: () => void;
  /**
   * Closes the list and ends the edit.
   */
  leave: () => void;
  /**
   * Moves the focus from the list to the field.
   */
  returnFocus: () => void;
}

/**
 * State of a `Suggest` without a field.
 */
export const EMPTY_FIELD: SuggestFieldState = {
  query: '',
  filter: null,
  isWaiting: false,
  isOpen: false,
  isShown: false,
  frame: null,
  after: null,
  select: noop,
  cancel: noop,
  leave: noop,
  returnFocus: noop,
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
   * Selects an option or nothing.
   */
  changeValue: (item: SuggestItem | null) => void;
  /**
   * Flag, the list is open, even with nothing to show.
   */
  isOpen: boolean;
  /**
   * Opens or closes the list, or asks the consumer to do it.
   */
  changeOpen: (isOpen: boolean) => void;
  /**
   * Flag, the consumer is loading the options.
   */
  isLoading: boolean;
  /**
   * Position of the highlighted option among the shown ones.
   */
  activeIndex: number;
  /**
   * Highlights an option.
   */
  setActiveIndex: (index: number) => void;
  /**
   * Options and state rows that the list has.
   */
  list: SuggestListState;
  /**
   * Stores the options and the state rows of the list.
   */
  setList: (list: SuggestListState) => void;
  /**
   * State of the field. It comes one render later than the props of the field,
   * before the browser paints.
   */
  field: SuggestFieldState;
  /**
   * State that the field has set last: another one in `field` means that
   * a new render is coming.
   */
  latestFieldRef: RefObject<SuggestFieldState>;
  /**
   * Stores the state of the field.
   */
  setField: (field: SuggestFieldState) => void;
  /**
   * Id of the `ul` with the options.
   */
  listId: string;
  /**
   * Native element of the field.
   */
  inputRef: MutableRefObject<SuggestFieldElement | null>;
  /**
   * Panel of the list.
   */
  panelRef: RefObject<HTMLDivElement>;
  /**
   * Flag, the last press belongs to the list or to an element that its content
   * renders elsewhere: the click after it is not a click outside.
   */
  isListPressRef: MutableRefObject<boolean>;
  /**
   * Scrolls the list to an option; null – the list is closed.
   */
  scrollToOptionRef: MutableRefObject<((index: number) => void) | null>;
}

/**
 * Returns the id of an option for `aria-activedescendant`.
 */
export const getOptionId = (listId: string, index: number) =>
  `${listId}-option-${index}`;

export const [SuggestProvider, useSuggestContext] =
  createComponentContext<SuggestContextProps>(ROOT_DISPLAY_NAME);
