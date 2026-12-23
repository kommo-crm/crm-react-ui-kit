/**
 * Constants of the Suggest e2e cases. The test file runs in Node: it imports
 * them from here, not from the playground with the components.
 */

export const LIST_TEST_ID = 'suggest-list';

export const VALUE_TEST_ID = 'suggest-value';

export const NEXT_TEST_ID = 'suggest-next';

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
  hasGroups?: boolean;
  stickyTitles?: 'single' | 'stack';
  /**
   * Color of the first title.
   */
  titleColor?: string;
  hasLongText?: boolean;
  hasElements?: boolean;
  state?: 'loading' | 'error';
  isAutocompleteEnabled?: boolean;
  isHighlightEnabled?: boolean;
  isDisabled?: boolean;
  isInvalid?: boolean;
  /**
   * Shows an icon at the end of the field.
   */
  hasIcon?: boolean;
  width?: number;
  /**
   * Empty space above the field: with a large one the list opens at the top.
   */
  offsetTop?: number;
}
