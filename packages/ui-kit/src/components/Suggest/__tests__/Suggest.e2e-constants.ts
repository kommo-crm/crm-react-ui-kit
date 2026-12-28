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

export const LONG_TEXTS = [
  'Nombre completo del contacto vinculado al cliente potencial',
  'Donaudampfschifffahrtselektrizitätenhauptbetriebswerk',
];

export interface SuggestTestProps {
  /**
   * Field of the case.
   * @default 'input'
   */
  field?: 'input' | 'inline';
  /**
   * Text of the selected option.
   */
  value?: string;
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
