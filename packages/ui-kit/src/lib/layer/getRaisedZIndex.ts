const getZIndex = (element: Element) => {
  const { position, zIndex } = getComputedStyle(element);

  return position === 'static' ? NaN : parseInt(zIndex);
};

/**
 * Returns `z-index` that decides whether the trigger lies above the popup: the
 * one of its outermost ancestor without the popup inside. `0` when no ancestor
 * has it.
 */
const getLayer = (trigger: Element, popup: Element) => {
  let layer = 0;

  for (
    let current: Element | null = trigger;
    current && !current.contains(popup);
    current = current.parentElement
  ) {
    const zIndex = getZIndex(current);

    if (!Number.isNaN(zIndex)) {
      layer = zIndex;
    }
  }

  return layer;
};

/**
 * Returns `z-index` that puts the popup above everything its trigger lies in,
 * for example above a window. Returns `undefined` when `z-index` of the popup
 * itself is enough.
 */
export const getRaisedZIndex = (trigger: Element, popup: Element) => {
  const layer = getLayer(trigger, popup);

  /**
   * With the same `z-index` the element that goes later in the document lies
   * above.
   */
  const isPopupEarlier =
    trigger.compareDocumentPosition(popup) === Node.DOCUMENT_POSITION_PRECEDING;

  const zIndex = isPopupEarlier ? layer + 1 : layer;

  return zIndex > (getZIndex(popup) || 0) ? zIndex : undefined;
};
