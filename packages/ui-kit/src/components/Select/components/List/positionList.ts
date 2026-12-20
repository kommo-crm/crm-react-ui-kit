import {
  autoUpdate,
  computePosition,
  flip,
  offset,
} from '@floating-ui/react-dom';

/**
 * Keep the existing CSS placement when the list fits. Above the anchor,
 * mirror the CSS top inset so the list keeps its alignment with the button.
 */
export const positionList = (popup: HTMLDivElement, list: HTMLUListElement) => {
  const reference = popup.offsetParent ?? popup.parentElement;

  if (!reference) {
    return undefined;
  }

  const { top, bottom, visibility } = popup.style;
  let revision = 0;
  let needsFocus = true;

  const update = async () => {
    const current = ++revision;
    const anchor = popup.offsetParent;

    if (!anchor) {
      /**
       * A hidden list can acquire its offset parent after mounting.
       */
      list.focus({ preventScroll: true });

      return;
    }

    if (needsFocus) {
      popup.style.visibility = 'hidden';
    }

    const previousTop = popup.style.top;
    const previousBottom = popup.style.bottom;

    /**
     * Read the consumer's current CSS inset, including responsive overrides.
     */
    popup.style.top = top;
    popup.style.bottom = bottom;
    const inset = parseFloat(getComputedStyle(popup).top) || 0;

    popup.style.top = previousTop;
    popup.style.bottom = previousBottom;

    const { placement } = await computePosition(anchor, popup, {
      placement: 'bottom',
      middleware: [
        offset(({ rects }) => inset - rects.reference.height),
        flip({ crossAxis: false }),
      ],
    });

    if (current === revision) {
      popup.style.top = placement === 'top' ? 'auto' : top;
      popup.style.bottom = placement === 'top' ? `${inset}px` : bottom;
      popup.style.visibility = visibility;

      if (needsFocus) {
        needsFocus = false;
        list.focus({ preventScroll: true });
      }
    }
  };

  const stop = autoUpdate(reference, popup, () => {
    void update();
  });

  return () => {
    ++revision;
    stop();
    popup.style.top = top;
    popup.style.bottom = bottom;
    popup.style.visibility = visibility;
  };
};
