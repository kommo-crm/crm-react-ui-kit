/**
 * Whether the element is removed from the document or lies under
 * `display: none`.
 */
export const isElementHidden = (element: HTMLElement): boolean => {
  if (!element.isConnected) {
    return true;
  }

  /**
   * Styles are checked instead of `getClientRects()`, which is always empty in
   * jsdom: there every layer would look hidden.
   */
  let current: HTMLElement | null = element;

  while (current) {
    if (getComputedStyle(current).display === 'none') {
      return true;
    }

    current = current.parentElement;
  }

  return false;
};
