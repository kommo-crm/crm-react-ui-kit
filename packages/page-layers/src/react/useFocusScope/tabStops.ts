import { isElementHidden } from '../../lib/isElementHidden.js';

/**
 * Everything Tab may stop at. `tabIndex` can't replace the list: for
 * `contenteditable` it is `-1` until the attribute is set.
 */
const CANDIDATE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button',
  'input:not([type="hidden"])',
  'select',
  'textarea',
  'summary',
  'iframe',
  'audio[controls]',
  'video[controls]',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]',
].join();

/**
 * A closed `<details>` shows only its summary. `checkVisibility` in WebKit
 * doesn't know about that.
 */
const isInClosedDetails = (element: Element): boolean => {
  const details = element.parentElement?.closest('details:not([open])');

  if (!details) {
    return false;
  }

  const summary = details.querySelector(':scope > summary');

  return !summary?.contains(element) || isInClosedDetails(details);
};

const isVisible = (element: HTMLElement) => {
  if (
    isElementHidden(element) ||
    isInClosedDetails(element) ||
    getComputedStyle(element).visibility === 'hidden'
  ) {
    return false;
  }

  /**
   * Knows about `content-visibility`. Missing in jsdom and in browsers older
   * than 2024.
   */
  return element.checkVisibility?.() ?? true;
};

const isTabStop = (element: HTMLElement) => {
  const hasNegativeTabIndex =
    element.hasAttribute('tabindex') && element.tabIndex < 0;

  return (
    !hasNegativeTabIndex &&
    /**
     * Also covers the fields of `<fieldset disabled>`.
     */
    !element.matches(':disabled') &&
    !element.closest('[inert]') &&
    isVisible(element)
  );
};

const getRadioGroup = (element: Element) => {
  if (!(element instanceof HTMLInputElement) || element.type !== 'radio') {
    return null;
  }

  const { form, name } = element;

  return name ? { form, name } : null;
};

const isSameRadioGroup = (first: Element, second: Element) => {
  const firstGroup = getRadioGroup(first);
  const secondGroup = getRadioGroup(second);

  return (
    firstGroup !== null &&
    secondGroup !== null &&
    firstGroup.name === secondGroup.name &&
    firstGroup.form === secondGroup.form
  );
};

/**
 * Tab enters a radio group through its checked button.
 */
const isSkippedInGroup = (element: Element, candidates: HTMLElement[]) => {
  const checked = candidates.find((candidate) => {
    return (
      isSameRadioGroup(element, candidate) &&
      (candidate as HTMLInputElement).checked
    );
  });

  return checked !== undefined && checked !== element;
};

/**
 * On the way back an ancestor of the reference also comes next.
 */
const isAfter = (element: Node, reference: Node, isBackward: boolean) => {
  const direction = isBackward
    ? Node.DOCUMENT_POSITION_PRECEDING
    : Node.DOCUMENT_POSITION_FOLLOWING;

  // eslint-disable-next-line no-bitwise
  return (reference.compareDocumentPosition(element) & direction) !== 0;
};

/**
 * Says where to move the focus when Tab would leave the container:
 *
 * - `undefined` — there is one more stop ahead, the browser will do it;
 * - `null` — the container has no stops at all.
 */
export const getWrappedTabStop = (
  container: HTMLElement,
  current: Element,
  isBackward: boolean
): HTMLElement | null | undefined => {
  const candidates = [
    ...container.querySelectorAll<HTMLElement>(CANDIDATE_SELECTOR),
  ];

  if (isBackward) {
    candidates.reverse();
  }

  const isStop = (candidate: HTMLElement) => {
    return !isSkippedInGroup(candidate, candidates) && isTabStop(candidate);
  };

  const hasStopAhead = candidates.some((candidate) => {
    return (
      isAfter(candidate, current, isBackward) &&
      !isSameRadioGroup(candidate, current) &&
      isStop(candidate)
    );
  });

  return hasStopAhead ? undefined : (candidates.find(isStop) ?? null);
};
