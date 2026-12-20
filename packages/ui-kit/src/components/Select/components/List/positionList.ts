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
export const positionList = (list: HTMLUListElement) => {
  const reference = list.offsetParent ?? list.parentElement;

  if (!reference) {
    return undefined;
  }

  const { top, bottom, visibility } = list.style;
  let revision = 0;
  let needsFocus = true;

  const update = async () => {
    const current = ++revision;
    const anchor = list.offsetParent;

    if (!anchor) {
      /**
       * A hidden list can acquire its offset parent after mounting.
       */
      list.focus({ preventScroll: true });

      return;
    }

    if (needsFocus) {
      list.style.visibility = 'hidden';
    }

    const previousTop = list.style.top;
    const previousBottom = list.style.bottom;

    /**
     * Read the consumer's current CSS inset, including responsive overrides.
     */
    list.style.top = top;
    list.style.bottom = bottom;
    const inset = parseFloat(getComputedStyle(list).top) || 0;

    list.style.top = previousTop;
    list.style.bottom = previousBottom;

    const { placement } = await computePosition(anchor, list, {
      placement: 'bottom',
      middleware: [
        offset(({ rects }) => inset - rects.reference.height),
        flip({ crossAxis: false }),
      ],
    });

    if (current === revision) {
      list.style.top = placement === 'top' ? 'auto' : top;
      list.style.bottom = placement === 'top' ? `${inset}px` : bottom;
      list.style.visibility = visibility;

      if (needsFocus) {
        needsFocus = false;
        list.focus({ preventScroll: true });
      }
    }
  };

  const stop = autoUpdate(reference, list, () => {
    void update();
  });

  return () => {
    ++revision;
    stop();
    list.style.top = top;
    list.style.bottom = bottom;
    list.style.visibility = visibility;
  };
};
