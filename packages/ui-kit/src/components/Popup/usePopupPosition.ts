import { useLayoutEffect, useRef, useState } from 'react';
import {
  autoUpdate,
  flip,
  offset,
  shift,
  useFloating,
  type Placement,
} from '@floating-ui/react-dom';

import type { PopupProps, PopupSide } from './Popup.props';

const getGap = (surface: HTMLElement, gap?: number) =>
  gap ?? (parseFloat(getComputedStyle(surface).scrollMarginTop) || 0);

const SCROLLABLE = /auto|scroll/;
const LOCKED = /hidden|clip/;

/**
 * Returns the nearest ancestor that the user can scroll. An ancestor with
 * `overflow: hidden` does not count: the user could not scroll it back. Null
 * under `position: fixed`, where scrolling the page does not move the anchor.
 */
const getScroller = (anchor: HTMLElement) => {
  const {
    body,
    documentElement: root,
    scrollingElement,
  } = anchor.ownerDocument;
  const overflowOf = (element: Element) => getComputedStyle(element).overflowY;
  /**
   * The page takes the overflow of the body when the root leaves it visible.
   */
  const page = overflowOf(root) === 'visible' ? body : root;

  for (
    let element: HTMLElement | null = anchor;
    element && element !== page;
    element = element.parentElement
  ) {
    if (
      SCROLLABLE.test(overflowOf(element)) &&
      element.scrollHeight > element.clientHeight
    ) {
      return element;
    }

    if (getComputedStyle(element).position === 'fixed') {
      return null;
    }
  }

  return LOCKED.test(overflowOf(page)) ? null : scrollingElement;
};

/**
 * Scrolls the nearest scrollable ancestor to reveal the panel on its opening
 * side.
 */
const revealPanel = (
  anchor: HTMLElement,
  surface: HTMLElement,
  side: PopupSide,
  gap: number
) => {
  const scroller = getScroller(anchor);

  if (!scroller) {
    return;
  }

  const isPage = scroller === anchor.ownerDocument.scrollingElement;
  const top = isPage
    ? 0
    : scroller.getBoundingClientRect().top + scroller.clientTop;
  const bottom = top + scroller.clientHeight;
  const trigger = anchor.getBoundingClientRect();
  const { height } = surface.getBoundingClientRect();
  /**
   * The trigger stays in view: the focus can be in it, e.g. in a text field.
   */
  const delta =
    side === 'bottom'
      ? Math.max(
          0,
          Math.min(trigger.bottom + gap + height - bottom, trigger.top - top)
        )
      : Math.min(
          0,
          Math.max(trigger.top - gap - height - top, trigger.bottom - bottom)
        );

  if (delta) {
    scroller.scrollTop += delta;
  }
};

/**
 * Positions the panel against its trigger within the clipping ancestors.
 */
export const usePopupPosition = (
  anchor: HTMLElement,
  {
    side = 'bottom',
    align = 'start',
    gap,
    overflowBehavior = 'flip',
    className,
    style,
  }: Pick<
    PopupProps,
    'side' | 'align' | 'gap' | 'overflowBehavior' | 'className' | 'style'
  >
) => {
  const [openingSide, setOpeningSide] = useState<PopupSide | null>(null);
  const scroll = overflowBehavior === 'scroll';
  const locked = scroll ? openingSide : null;
  const positionSide = locked ?? side;
  const preferred: Placement =
    align === 'center' ? positionSide : `${positionSide}-start`;
  const opposite = side === 'bottom' ? 'top' : 'bottom';
  const fallback: Placement =
    align === 'center' ? opposite : `${opposite}-start`;
  const floating = useFloating({
    elements: { reference: anchor },
    placement: preferred,
    strategy: 'fixed',
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(({ elements }) => getGap(elements.floating, gap), [gap]),
      !locked &&
        flip({
          altBoundary: true,
          crossAxis: false,
          fallbackPlacements: [fallback],
          fallbackStrategy: scroll ? 'initialPlacement' : 'bestFit',
        }),
      shift({ altBoundary: true }),
    ],
  });
  const { elements, placement, isPositioned, update } = floating;
  const lastCssGap = useRef<number>();
  const actualSide = placement.startsWith('top') ? 'top' : 'bottom';

  useLayoutEffect(() => {
    if (gap !== undefined || !elements.floating) {
      lastCssGap.current = undefined;

      return;
    }

    const cssGap = getGap(elements.floating);

    if (lastCssGap.current !== undefined && cssGap !== lastCssGap.current) {
      update();
    }

    lastCssGap.current = cssGap;
  }, [className, style, gap, elements.floating, update]);

  useLayoutEffect(() => {
    if (scroll && !openingSide && isPositioned && elements.floating) {
      setOpeningSide(actualSide);
      revealPanel(
        anchor,
        elements.floating,
        actualSide,
        getGap(elements.floating, gap)
      );
    }
  }, [
    anchor,
    scroll,
    openingSide,
    isPositioned,
    elements.floating,
    actualSide,
    gap,
  ]);

  return { ...floating, actualSide };
};
