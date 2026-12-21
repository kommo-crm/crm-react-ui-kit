import { useLayoutEffect, useState } from 'react';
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
 * Прокручивает обрезающих предков до края панели на выбранной стороне.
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
 * Привязывает панель к триггеру в пределах его обрезающих предков.
 */
export const usePopupPosition = (
  anchor: HTMLElement,
  {
    side = 'bottom',
    align = 'start',
    gap,
    overflowBehavior = 'flip',
  }: Pick<PopupProps, 'side' | 'align' | 'gap' | 'overflowBehavior'>
) => {
  const preferred: Placement = align === 'center' ? side : `${side}-start`;
  const opposite = side === 'bottom' ? 'top' : 'bottom';
  const fallback: Placement =
    align === 'center' ? opposite : `${opposite}-start`;
  const [opening, setOpening] = useState<Placement | null>(null);
  const scroll = overflowBehavior === 'scroll';
  const locked = scroll ? opening : null;
  const floating = useFloating({
    elements: { reference: anchor },
    placement: locked ?? preferred,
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
  const { elements, placement, isPositioned } = floating;
  const actualSide = placement.startsWith('top') ? 'top' : 'bottom';

  useLayoutEffect(() => {
    if (scroll && !opening && isPositioned && elements.floating) {
      setOpening(placement);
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
    opening,
    isPositioned,
    elements.floating,
    placement,
    actualSide,
    gap,
  ]);

  return { ...floating, actualSide };
};
