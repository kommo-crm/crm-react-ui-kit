/**
 * Scale the element is shown with, such as in a window that opens with
 * `scale()`: `getBoundingClientRect` includes it, while lengths in CSS do not.
 * `offsetWidth` is rounded, so a difference under a pixel is not a scale.
 */
export const getScale = (element: HTMLElement) => {
  const { width } = element.getBoundingClientRect();
  const { offsetWidth } = element;

  if (!width || !offsetWidth || Math.abs(width - offsetWidth) < 1) {
    return 1;
  }

  return width / offsetWidth;
};
