/**
 * Whether `target` is the space of `outsideElement` around the layer. An element
 * drawn on it, like a scrollbar, doesn't count.
 */
export const isInEmptySpace = (
  target: Node,
  layerElement: HTMLElement,
  outsideElement: HTMLElement
): boolean => {
  /**
   * The rest of `outsideElement` is what the layer is wrapped in.
   */
  return (
    target === outsideElement ||
    (outsideElement.contains(target) && target.contains(layerElement))
  );
};
