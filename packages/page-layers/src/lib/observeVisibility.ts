import { isElementHidden } from './isElementHidden.js';

/**
 * Calls `onChange` when the element is hidden, removed from the document or
 * shown again by the code that doesn't own it.
 *
 * Returns the function that stops watching.
 */
export const observeVisibility = (
  element: HTMLElement,
  onChange: () => void
): (() => void) => {
  /**
   * Missing in jsdom and in the oldest supported browsers.
   */
  if (typeof ResizeObserver === 'undefined') {
    return () => undefined;
  }

  let isHidden = isElementHidden(element);

  /**
   * In all these cases the size of the element changes to zero or back.
   */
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
