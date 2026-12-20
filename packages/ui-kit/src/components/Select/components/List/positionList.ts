import { computePosition, flip, offset } from '@floating-ui/react-dom';

/**
 * Choose the side once per opening. CSS keeps the popup attached to its
 * anchor as they scroll together.
 */
export const positionList = (popup: HTMLDivElement, list: HTMLUListElement) => {
  const { top, bottom, visibility } = popup.style;
  let cancelled = false;
  let observer: ResizeObserver | undefined;

  const place = async () => {
    const anchor = popup.offsetParent;

    if (!anchor) {
      return;
    }

    observer?.disconnect();
    popup.style.visibility = 'hidden';

    const inset = parseFloat(getComputedStyle(popup).top) || 0;
    const { placement } = await computePosition(anchor, popup, {
      placement: 'bottom',
      middleware: [
        offset(({ rects }) => inset - rects.reference.height),
        flip({ crossAxis: false }),
      ],
    });

    if (cancelled) {
      return;
    }

    if (placement === 'top') {
      popup.style.top = 'auto';
      popup.style.bottom = `${inset}px`;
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
