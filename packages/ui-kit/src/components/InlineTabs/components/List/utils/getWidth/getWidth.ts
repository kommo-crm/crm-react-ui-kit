/**
 * Width in the lengths of CSS, without the scale from `getScale`. Fractional:
 * rounded sizes would add up to a sum that is off by up to a pixel per tab.
 * At zero scale the box is empty, so only the rounded width is known.
 */
export const getWidth = (element: HTMLElement, scale: number) =>
  scale === 0
    ? element.offsetWidth
    : element.getBoundingClientRect().width / scale;
