import { useLayoutEffect, useRef, useState } from 'react';
import {
  autoUpdate,
  flip,
  getOverflowAncestors,
  offset,
  shift,
  useFloating,
  type Placement,
} from '@floating-ui/react-dom';

import type { PopupProps, PopupSide } from './Popup.props';

const getGap = (surface: HTMLElement, gap?: number) =>
  gap ?? (parseFloat(getComputedStyle(surface).scrollMarginTop) || 0);

/**
 * Scrolls clipping ancestors to reveal the panel on its opening side.
 */
const revealPanel = (
  anchor: HTMLElement,
  surface: HTMLElement,
  side: PopupSide,
  gap: number
) => {
  const doc = anchor.ownerDocument;
  const height = surface.getBoundingClientRect().height;

  for (const ancestor of getOverflowAncestors(anchor)) {
    const viewport = ancestor === doc.defaultView;
    const target = viewport ? doc.scrollingElement : ancestor;

    if (
      !target ||
      !('scrollHeight' in target) ||
      target.scrollHeight <= target.clientHeight
    ) {
      continue;
    }

    const top = viewport
      ? 0
      : target.getBoundingClientRect().top + target.clientTop;
    const bottom =
      top + (viewport ? doc.documentElement.clientHeight : target.clientHeight);
    const trigger = anchor.getBoundingClientRect();
    const delta =
      side === 'bottom'
        ? Math.max(0, trigger.bottom + gap + height - bottom)
        : Math.min(0, trigger.top - gap - height - top);

    if (delta) {
      target.scrollTop += delta;
    }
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
