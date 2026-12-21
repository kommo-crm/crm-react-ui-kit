import React, { forwardRef, useLayoutEffect, useMemo, useRef } from 'react';

import { Portal } from '@ui-kit/components/Portal';
import { pageLayers } from '@ui-kit/lib/layers/pageLayers';
import { mergeRefs } from '@ui-kit/lib/utils';

import type { PopupProps } from './Popup.props';
import { usePopupPosition } from './usePopupPosition';

const Panel = forwardRef<
  HTMLDivElement,
  Omit<PopupProps, 'anchor' | 'isOpen'> & { anchor: HTMLElement }
>((props, ref) => {
  const {
    anchor,
    onRequestClose,
    side,
    align,
    gap,
    overflowBehavior,
    style,
    ...panelProps
  } = props;
  const { refs, strategy, x, y, actualSide, update } = usePopupPosition(
    anchor,
    {
      side,
      align,
      gap,
      overflowBehavior,
    }
  );
  const surface = useRef<HTMLDivElement>(null);
  const panelRef = useMemo(
    () => mergeRefs<HTMLDivElement>(surface, refs.setFloating, ref),
    [refs.setFloating, ref]
  );
  const request = useRef(onRequestClose);

  useLayoutEffect(() => {
    update();
  }, [update, panelProps.className, style, gap]);

  useLayoutEffect(() => {
    request.current = onRequestClose;
  }, [onRequestClose]);

  useLayoutEffect(() => {
    const panel = surface.current;

    if (!panel) {
      return;
    }

    const doc = anchor.ownerDocument;
    let focusAtEscape: Element | null = null;
    const unregister = pageLayers(doc).register({
      trigger: anchor,
      surface: panel,
      requestClose: (reason) => {
        focusAtEscape = reason === 'escape' ? doc.activeElement : null;
        request.current(reason);
      },
    });

    return () => {
      unregister();

      if (
        focusAtEscape &&
        anchor.isConnected &&
        (doc.activeElement === focusAtEscape || doc.activeElement === doc.body)
      ) {
        anchor.focus({ preventScroll: true });
      }
    };
  }, [anchor]);

  return (
    <Portal
      {...panelProps}
      container={anchor.ownerDocument.body}
      ref={panelRef}
      data-side={actualSide}
      style={{ ...style, position: strategy, left: x, top: y }}
    />
  );
});

Panel.displayName = 'Popup.Panel';

export const Popup = forwardRef<HTMLDivElement, PopupProps>(
  ({ anchor, isOpen, ...props }, ref) =>
    isOpen && anchor ? <Panel {...props} anchor={anchor} ref={ref} /> : null
);

Popup.displayName = 'Popup';
