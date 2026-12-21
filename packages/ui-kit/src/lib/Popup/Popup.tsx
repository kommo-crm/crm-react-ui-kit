import React, { forwardRef, useLayoutEffect, useMemo, useRef } from 'react';
import { flushSync } from 'react-dom';

import { Portal } from '@ui-kit/components/Portal';
import { pageLayers, updateLayerTrigger } from '@ui-kit/lib/layers/pageLayers';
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
  const { refs, strategy, x, y, actualSide } = usePopupPosition(anchor, {
    side,
    align,
    gap,
    overflowBehavior,
    className: panelProps.className,
    style,
  });
  const surface = useRef<HTMLDivElement>(null);
  const panelRef = useMemo(
    () => mergeRefs<HTMLDivElement>(surface, refs.setFloating, ref),
    [refs.setFloating, ref]
  );
  const latest = useRef({ anchor, onRequestClose });
  const doc = anchor.ownerDocument;

  useLayoutEffect(() => {
    if (
      latest.current.anchor !== anchor &&
      surface.current &&
      latest.current.anchor.ownerDocument === doc
    ) {
      updateLayerTrigger(surface.current, anchor);
    }

    latest.current = { anchor, onRequestClose };
  }, [anchor, onRequestClose, doc]);

  useLayoutEffect(() => {
    const panel = surface.current;

    if (!panel) {
      return;
    }

    return pageLayers(doc).register({
      trigger: latest.current.anchor,
      surface: panel,
      requestClose: (reason) => {
        const { anchor: trigger, onRequestClose: request } = latest.current;

        if (reason === 'outside') {
          request(reason);

          return;
        }

        const focused = doc.activeElement;

        /**
         * Дожидаемся коммита запроса Escape: владелец может оставить окно открытым.
         */
        flushSync(() => request(reason));

        if (
          !panel.isConnected &&
          trigger.isConnected &&
          (doc.activeElement === focused || doc.activeElement === doc.body)
        ) {
          trigger.focus({ preventScroll: true });
        }
      },
    });
  }, [doc]);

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
