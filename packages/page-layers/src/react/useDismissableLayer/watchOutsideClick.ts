import { type LayerHandle } from '../../LayerStack/index.js';

const PRIMARY_BUTTON = 0;

/**
 * Calls `onOutsideClick` for a click that both began and ended outside while
 * the layer was on top. Selecting text with the button released outside is not
 * such a click.
 *
 * Returns the function that stops watching.
 */
export const watchOutsideClick = (
  layer: LayerHandle,
  isOutside: (event: Event) => boolean,
  onOutsideClick: () => void
): (() => void) => {
  let hasBegunOutside = false;

  /**
   * The layer may be mounted by a press that still bubbles to `document`.
   * `isTopLayer` knows that the layer was not there when the press started.
   */
  const handlePointerDown = (event: PointerEvent) => {
    hasBegunOutside =
      event.button === PRIMARY_BUTTON &&
      !event.ctrlKey &&
      layer.isTopLayer(event) &&
      isOutside(event);
  };

  /**
   * A press released over the layer ends with a `click` on the common ancestor
   * of both points, and that one may be outside.
   */
  const handlePointerUp = (event: PointerEvent) => {
    hasBegunOutside = hasBegunOutside && isOutside(event);
  };

  /**
   * The browser took the gesture over, for example to scroll the page.
   */
  const handlePointerCancel = () => {
    hasBegunOutside = false;
  };

  const handleClick = (event: MouseEvent) => {
    const isClick =
      hasBegunOutside && layer.isTopLayer(event) && isOutside(event);

    hasBegunOutside = false;

    if (isClick) {
      onOutsideClick();
    }
  };

  document.addEventListener('pointerdown', handlePointerDown);
  document.addEventListener('pointerup', handlePointerUp, true);
  document.addEventListener('pointercancel', handlePointerCancel);
  document.addEventListener('click', handleClick, true);

  return () => {
    document.removeEventListener('pointerdown', handlePointerDown);
    document.removeEventListener('pointerup', handlePointerUp, true);
    document.removeEventListener('pointercancel', handlePointerCancel);
    document.removeEventListener('click', handleClick, true);
  };
};
