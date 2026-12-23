import { computePosition, flip, offset } from '@floating-ui/react-dom';

/**
 * Returns the CSS `bottom` of a popup that opens up. It keeps the same distance
 * from the button as `inset`, the CSS `top` of a popup that opens down.
 */
const getUpwardInset = (
  anchor: HTMLElement,
  button: HTMLButtonElement | null,
  inset: number
) => {
  if (!button || !anchor.contains(button)) {
    return inset;
  }

  const { clientHeight, clientTop, offsetHeight } = anchor;
  const anchorRect = anchor.getBoundingClientRect();
  const buttonRect = button.getBoundingClientRect();
  /**
   * A transform changes the measured sizes, but `top` and `bottom` are set
   * in the pixels of the anchor, inside its border.
   */
  const scale = anchorRect.height / offsetHeight || 1;
  const spaceAbove = (buttonRect.top - anchorRect.top) / scale - clientTop;
  const spaceBelow =
    (anchorRect.bottom - buttonRect.bottom) / scale -
    (offsetHeight - clientHeight - clientTop);

  const buttonInset = Math.min(inset, 0) + Math.max(inset - spaceAbove, 0);
  /**
   * Content of the Select below the button moves the list down, but not up:
   * there the list touches the button, or keeps the gap set by the theme.
   */
  const maxButtonInset =
    buttonRect.height / scale + Math.max(inset - clientHeight, 0);

  return spaceBelow + Math.min(buttonInset, maxButtonInset);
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
  const { top, bottom, opacity } = popup.style;
  const { activeElement } = document;
  let cancelled = false;
  let observer: ResizeObserver | undefined;

  const place = async () => {
    const anchor = popup.offsetParent as HTMLElement | null;

    if (!anchor) {
      return;
    }

    observer?.disconnect();
    /**
     * `visibility: hidden` would take the focus away from the list.
     */
    popup.style.opacity = '0';

    const inset = parseFloat(getComputedStyle(popup).top) || 0;
    const upwardInset = getUpwardInset(anchor, button, inset);
    /**
     * A theme with `top: auto` and a class with `bottom` open the list up
     * without a flip: it sticks out above the anchor more than below it.
     */
    const isOpenedUpByStyles =
      inset < 0 && -inset > inset + popup.offsetHeight - anchor.clientHeight;

    const { placement } = await computePosition(anchor, popup, {
      placement: 'bottom',
      middleware: [
        offset(
          ({ rects, placement: side }) =>
            (side === 'top' ? upwardInset : inset) - rects.reference.height
        ),
        /**
         * A list that fits neither side opens down: a page or a container can
         * be scrolled to its end, but not to a part above its start. In a panel
         * that does not scroll the last options stay out of view.
         */
        !isOpenedUpByStyles &&
          flip({ crossAxis: false, fallbackStrategy: 'initialPlacement' }),
      ],
    });

    if (cancelled) {
      return;
    }

    if (placement === 'top') {
      popup.style.top = 'auto';
      popup.style.bottom = `${upwardInset}px`;
    }

    /**
     * Scrolls only when a part of the list is out of view.
     */
    popup.scrollIntoView({ block: 'nearest' });
    popup.style.opacity = opacity;

    /**
     * An open list takes the focus when its hidden container is shown, unless
     * the user or the consumer has moved the focus by then.
     */
    if (observer && document.activeElement === activeElement) {
      list.focus({ preventScroll: true });
    }
  };

  /**
   * The focus moves before the list is placed: a parent that focuses its own
   * field on open, for example a field inside the button, does it later and
   * keeps the focus.
   */
  list.focus({ preventScroll: true });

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
  }

  return () => {
    cancelled = true;
    observer?.disconnect();
    popup.style.top = top;
    popup.style.bottom = bottom;
    popup.style.opacity = opacity;
  };
};
