import { isElementHidden } from './isElementHidden.js';

/**
 * Calls `onChange` when the element is hidden, removed from the document or
 * shown again by the code that doesn't own it. In all these cases its size
 * changes to zero or back.
 *
 * Returns the function that stops watching.
 */
export const observeVisibility = (
  element: HTMLElement,
  onChange: () => void
): (() => void) => {
  /**
   * The class is missing in jsdom.
   */
  if (typeof ResizeObserver === 'undefined') {
    return () => undefined;
  }

  let isHidden = isElementHidden(element);

  const observer = new ResizeObserver(() => {
    const isNowHidden = isElementHidden(element);

    if (isNowHidden !== isHidden) {
      isHidden = isNowHidden;
      onChange();
    }
  });

  observer.observe(element);

  return () => observer.disconnect();
};
