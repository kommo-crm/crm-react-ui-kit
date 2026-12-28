import { useLayoutEffect } from 'react';
import { computePosition, flip, offset } from '@floating-ui/react-dom';

import { type UseListPositionOptions } from './useListPosition.types';

/**
 * Returns the CSS `bottom` of a popup that opens up. It keeps the same distance
 * from the button as `inset`, the CSS `top` of a popup that opens down.
 */
const getUpwardInset = (
  popup: HTMLElement,
  button: HTMLElement,
  inset: number,
  blockHeight: number
) => {
  const popupRect = popup.getBoundingClientRect();
  const buttonRect = button.getBoundingClientRect();
  /**
   * A transform of a parent changes the measured sizes, but `top` and `bottom`
   * are set in the pixels before it.
   */
  const scale = popupRect.height / popup.offsetHeight || 1;
  const buttonHeight = buttonRect.height / scale;
  const spaceAbove = inset + (buttonRect.top - popupRect.top) / scale;
  const spaceBelow = blockHeight - spaceAbove - buttonHeight;

  const buttonInset = Math.min(inset, 0) + Math.max(inset - spaceAbove, 0);
  /**
   * Content of the Select below the button moves the list down, but not up:
   * there the list touches the button, or keeps the gap set by the theme.
   */
  const maxButtonInset = buttonHeight + Math.max(inset - blockHeight, 0);

  return spaceBelow + Math.min(buttonInset, maxButtonInset);
};

/**
 * Choose the side once per opening. CSS keeps the popup attached to its
 * anchor as they scroll together.
 */
const positionList = (
  popup: HTMLDivElement,
  focus: () => void,
  button: HTMLElement | null
) => {
  const { top, bottom } = popup.style;
  let cancelled = false;
  let observer: ResizeObserver | undefined;

  const place = async () => {
    const anchor = popup.offsetParent as HTMLElement | null;

    if (!anchor) {
      return;
    }

    observer?.disconnect();

    const style = getComputedStyle(popup);
    const inset = parseFloat(style.top) || 0;
    /**
     * Height that `top` and `bottom` count from. The height of the anchor
     * differs from it when the anchor scrolls, has a border or is the body.
     */
    const blockHeight =
      inset + popup.offsetHeight + (parseFloat(style.bottom) || 0);
    /**
     * A theme with `top: auto` and a class with `bottom` open the list up
     * without a flip: it sticks out above the anchor more than below it.
     */
    const isOpenedUpByStyles =
      inset < 0 && -inset > inset + popup.offsetHeight - blockHeight;
    /**
     * A list that opens up is attached to its button. Without the button in the
     * anchor, for example in a menu of a consumer with a form below the list,
     * it would cover the rest of the anchor.
     */
    const canOpenUp =
      !!button && anchor.contains(button) && !isOpenedUpByStyles;
    const upwardInset = canOpenUp
      ? getUpwardInset(popup, button, inset, blockHeight)
      : inset;

    const { placement } = await computePosition(anchor, popup, {
      placement: 'bottom',
      middleware: [
        offset(({ rects: { reference }, placement: side }) =>
          side === 'top'
            ? upwardInset - blockHeight + reference.y
            : inset - reference.height - reference.y
        ),
        /**
         * A list that fits neither side opens down: a page or a container can
         * be scrolled to its end, but not to a part above its start. In a panel
         * that does not scroll the last options stay out of view.
         */
        canOpenUp &&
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

    /**
     * A hidden list cannot take the focus on opening. It takes the focus when
     * it is shown, unless another element, for example a field, has it.
     */
    if (observer && document.activeElement === document.body) {
      focus();
    }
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
  }

  return () => {
    cancelled = true;
    observer?.disconnect();
    popup.style.top = top;
    popup.style.bottom = bottom;
  };
};

/**
 * Places the list of the Select when it opens. The side stays the same until
 * the list closes: a side that follows the scroll makes the open list jump.
 */
export const useListPosition = (options: UseListPositionOptions) => {
  const {
    isOpened,
    popupRef,
    buttonRef,
    anchorRef,
    container,
    isSearchable,
    onFocusRequest,
  } = options;

  useLayoutEffect(() => {
    if (isOpened && popupRef.current) {
      return positionList(
        popupRef.current,
        onFocusRequest,
        anchorRef?.current ?? buttonRef.current
      );
    }

    return undefined;
  }, [
    isOpened,
    container,
    isSearchable,
    popupRef,
    buttonRef,
    anchorRef,
    onFocusRequest,
  ]);
};
