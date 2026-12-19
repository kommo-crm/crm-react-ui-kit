/**
 * Constants of the Select List e2e cases. The test file runs in Node:
 * it imports them from here, not from the playground with the components.
 */

export const LIST_CLASS_NAME = 'e2e-select-list';

export const SELECT_CLASS_NAME = 'e2e-select';

/**
 * Where the Select stands and what the list holds.
 */
export type SelectListScenario =
  | 'scrolled'
  | 'consumerTopAtViewportBottom'
  | 'moreSpaceBelow'
  | 'modalBodyBottom'
  | 'longContent'
  | 'narrowParent'
  | 'pageBottom'
  | 'pageBottomTall'
  | 'pageBottomWithoutFlip'
  | 'pageScroll'
  | 'closed'
  | 'footerField'
  | 'footerNote'
  | 'footerHiddenField'
  | 'footerInvisibleField'
  | 'footerInertField'
  | 'footerEditor'
  | 'rightToLeft'
  | 'footerFirst'
  | 'emptyFooter'
  | 'emptyFooterFirst';

export interface SelectListTestProps {
  scenario: SelectListScenario;
}

/**
 * Height of the page in the cases that put the Select at its bottom edge.
 */
export const VIEWPORT_HEIGHT = 250;

/**
 * `top` of the consumer class, like the lists that open under the button.
 */
export const CONSUMER_TOP = 24;
