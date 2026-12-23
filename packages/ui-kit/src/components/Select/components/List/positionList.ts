import {
  computePosition,
  detectOverflow,
  flip,
  type Middleware,
  offset,
} from '@floating-ui/react-dom';

/**
 * Reports by how many pixels the popup crosses the bottom boundary.
 */
const bottomOverflow: Middleware = {
  name: 'bottomOverflow',
  fn: async (state) => ({
    data: { value: (await detectOverflow(state)).bottom },
  }),
};

/**
 * Returns the distance from the bottom of the button to the bottom of
 * the anchor, which is taller when the Select holds more than the button.
 */
const getSpaceBelowButton = (
  anchor: HTMLElement,
  button: HTMLButtonElement | null
) => {
  if (!button || !anchor.contains(button)) {
    return 0;
  }

  const { bottom, height } = anchor.getBoundingClientRect();
  const scale = height / anchor.offsetHeight || 1;
  const borderWidth =
    anchor.offsetHeight - anchor.clientHeight - anchor.clientTop;

  return (bottom - button.getBoundingClientRect().bottom) / scale - borderWidth;
};

/**
 * Choose the side once per opening. CSS keeps the popup attached to its
 * anchor as they scroll together.
 */
export const positionList = (
  popup: HTMLDivElement,
  list: HTMLUListElement,
  button: HTMLButtonElement | null
) => {
  const { top, bottom, visibility } = popup.style;
  let cancelled = false;
  let observer: ResizeObserver | undefined;

  const place = async () => {
    const anchor = popup.offsetParent as HTMLElement | null;

    if (!anchor) {
      return;
    }

    observer?.disconnect();
    popup.style.visibility = 'hidden';

    const inset = parseFloat(getComputedStyle(popup).top) || 0;
    const spaceBelowButton = getSpaceBelowButton(anchor, button);
    const { placement, middlewareData } = await computePosition(anchor, popup, {
      placement: 'bottom',
      middleware: [
        offset(
          ({ rects, placement: side }) =>
            inset -
            rects.reference.height +
            (side === 'top' ? spaceBelowButton : 0)
        ),
        /**
         * A list that fits neither side opens down: nothing can scroll to
         * the part above the start of the page.
         */
        flip({ crossAxis: false, fallbackStrategy: 'initialPlacement' }),
        bottomOverflow,
      ],
    });

    if (cancelled) {
      return;
    }

    if (placement === 'top') {
      popup.style.top = 'auto';
      popup.style.bottom = `${inset + spaceBelowButton}px`;
    } else if (middlewareData.bottomOverflow.value > 0) {
      popup.scrollIntoView({ block: 'nearest' });
    }

    popup.style.visibility = visibility;
    list.focus({ preventScroll: true });
  };

  if (popup.offsetParent) {
    void place();
  } else {
    /**
     * A list mounted inside a hidden container can only be measured after
     * the container becomes visible.
     */
    observer = new ResizeObserver(() => {
      void place();
    });
    observer.observe(popup);
    list.focus({ preventScroll: true });
  }

  return () => {
    cancelled = true;
    observer?.disconnect();
    popup.style.top = top;
    popup.style.bottom = bottom;
    popup.style.visibility = visibility;
  };
};
