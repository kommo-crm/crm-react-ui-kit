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

/**
 * Scrolls the trigger's ancestors to reveal the portalled calendar.
 */
const revealBelow = (anchor: HTMLElement, popup: HTMLElement) => {
  const doc = anchor.ownerDocument;
  const ancestors = getOverflowAncestors(anchor);
  const gap = parseFloat(getComputedStyle(popup).scrollMarginTop) || 0;

  for (const ancestor of ancestors) {
    const viewport = ancestor === doc.defaultView;
    const target = viewport ? doc.scrollingElement : ancestor;

    if (
      !(target instanceof Element) ||
      target.scrollHeight <= target.clientHeight
    ) {
      continue;
    }

    const edge = viewport
      ? doc.documentElement.clientHeight
      : target.getBoundingClientRect().top +
        target.clientTop +
        target.clientHeight;
    const trigger = anchor.getBoundingClientRect();
    const overflow =
      trigger.bottom + gap + popup.getBoundingClientRect().height - edge;

    if (overflow > 0) {
      target.scrollTop += overflow;
    }
  }
};

/**
 * Keeps the opening side while the portalled surface tracks its trigger.
 */
export const usePopupPosition = (anchor: HTMLElement | null, open: boolean) => {
  const [side, setSide] = useState<Placement | null>(null);
  const floating = useFloating({
    open,
    elements: { reference: anchor },
    placement: side ?? 'bottom-start',
    strategy: 'fixed',
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(
        ({ elements }) =>
          parseFloat(getComputedStyle(elements.floating).scrollMarginTop) || 0
      ),
      !side &&
        flip({
          altBoundary: true,
          crossAxis: false,
          fallbackPlacements: ['top-start'],
          fallbackStrategy: 'initialPlacement',
        }),
      shift({ altBoundary: true }),
    ],
  });
  const { elements, isPositioned, placement } = floating;

  useLayoutEffect(() => {
    if (!open) {
      setSide(null);
    } else if (isPositioned && !side && anchor && elements.floating) {
      setSide(placement);

      if (placement === 'bottom-start') {
        revealBelow(anchor, elements.floating);
      }
    }
  }, [open, isPositioned, side, placement, anchor, elements.floating]);

  return floating;
};
