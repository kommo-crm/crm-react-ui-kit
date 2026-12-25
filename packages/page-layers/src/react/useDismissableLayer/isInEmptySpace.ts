/**
 * Whether `target` is the space of `outsideElement` around the layer. An element
 * drawn on it, like a scrollbar, is neither `outsideElement` nor a wrapper of
 * the layer.
 */
export const isInEmptySpace = (
  target: Node,
  layerElement: HTMLElement,
  outsideElement: HTMLElement
): boolean => {
  return (
    target === outsideElement ||
    (outsideElement.contains(target) && target.contains(layerElement))
  );
};
