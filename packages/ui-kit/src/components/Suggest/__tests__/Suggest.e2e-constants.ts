/**
 * Constants of the Suggest e2e cases. The test file runs in Node: it imports
 * them from here, not from the playground with the components.
 */

export const LIST_TEST_ID = 'suggest-list';

export const VALUE_TEST_ID = 'suggest-value';

export const NEXT_TEST_ID = 'suggest-next';

/**
 * Event of the window that answers the request of a case.
 */
export const ANSWER_EVENT = 'suggest-answer';

/**
 * Time that a portion of options takes, in ms.
 */
export const PORTION_DELAY = 100;

export const LONG_TEXTS = [
  'Nombre completo del contacto vinculado al cliente potencial',
  'Donaudampfschifffahrtselektrizitätenhauptbetriebswerk',
];

export interface SuggestTestProps {
  /**
   * Field of the case.
   * @default 'input'
   */
  field?: 'input' | 'inline' | 'area' | 'own' | 'own centered' | 'plain input';
  /**
   * Text of the selected option.
   */
  value?: string;
  /**
   * Text that is not selected.
   */
  text?: string;
  /**
   * Shows the list on the first render.
   */
  isDefaultOpen?: boolean;
  /**
   * Places a button next to the field in a flex row.
   */
  hasButton?: boolean;
  /**
   * Hides the placeholder in focus.
   */
  isPlaceholderHidden?: boolean;
  /**
   * Lets a `textarea` grow with its text.
   */
  isAutosized?: boolean;
  /**
   * Maximum height of a `textarea`.
   */
  maxHeight?: number;
  /**
   * Shows the options in groups.
   */
  hasGroups?: boolean;
  /**
   * Shows this number of groups with four options in each; one and two groups
   * have twelve, to scroll.
   */
  groupsCount?: number;
  /**
   * Titles that stay in view.
   * @default 'single'
   */
  stickyTitles?: 'single' | 'stack';
  /**
   * Takes the title from the groups at these positions.
   */
  untitledGroups?: readonly number[];
  /**
   * Loads portions of twenty options until there are sixty.
   */
  hasPortions?: boolean;
  /**
   * Shows `Suggest.LoadingMore` after the options.
   */
  isLoadingMore?: boolean;
  /**
   * Color of the first title.
   */
  titleColor?: string;
  /**
   * Shows options that are wider than the list; with groups, a long title.
   */
  hasLongText?: boolean;
  /**
   * Shows options with an element instead of a string.
   */
  hasElements?: boolean;
  /**
   * Shows the spinner in the field or the row with an error.
   */
  state?: 'loading' | 'error';
  /**
   * Completes the query with the highlighted option.
   */
  isAutocompleteEnabled?: boolean;
  /**
   * Marks the query in the options.
   */
  isHighlightEnabled?: boolean;
  /**
   * Turns the field off.
   */
  isDisabled?: boolean;
  /**
   * Shows the field with the text of an error.
   */
  isInvalid?: boolean;
  /**
   * Shows the text of an error to the right of the field.
   */
  isErrorAtRight?: boolean;
  /**
   * Number of characters that opens the list.
   */
  minQueryLength?: number;
  /**
   * Shows `Suggest.Empty` when no option matches.
   * @default true
   */
  hasEmpty?: boolean;
  /**
   * Shows the row that creates an option at the end of the list.
   */
  canCreate?: boolean;
  /**
   * Shows an icon at the end of the field.
   */
  hasIcon?: boolean;
  /**
   * Width of the parent of the field.
   */
  width?: number;
  /**
   * Empty space above the field: with a large one the list opens at the top.
   */
  offsetTop?: number;
}
