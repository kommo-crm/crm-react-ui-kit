import React, { type KeyboardEvent, forwardRef, useMemo, useRef } from 'react';
import { flushSync } from 'react-dom';

import { usePageLayer } from '@kommo-crm/page-layers/react';

import { Portal } from '@ui-kit/components/Portal';
import { KeyboardKey } from '@ui-kit/lib/keyboard';
import { mergeRefs } from '@ui-kit/lib/utils';

import type { PopupProps } from './Popup.props';
import { useOutsideClose } from './useOutsideClose';
import { usePopupLayer } from './usePopupLayer';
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
    onKeyDown,
    onClickCapture,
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

  const raisedZIndex = usePopupLayer(anchor, surface);

  const markInsideClick = useOutsideClose(surface, anchor, () =>
    onRequestClose('outside')
  );

  usePageLayer({ ref: surface, isOpen: true });

  /**
   * Escape is marked handled, so a parent panel skips it. A control of the
   * panel that uses Escape itself marks it the same way.
   */
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);

    const { isComposing, keyCode } = event.nativeEvent;

    if (
      event.key !== KeyboardKey.ESCAPE ||
      event.defaultPrevented ||
      isComposing ||
      keyCode === 229
    ) {
      return;
    }

    event.preventDefault();

    const panel = event.currentTarget;
    const doc = anchor.ownerDocument;
    const focused = doc.activeElement;

    /**
     * Restore focus only after the owner commits the Escape request.
     */
    flushSync(() => onRequestClose('escape'));

    if (
      !panel.isConnected &&
      anchor.isConnected &&
      (doc.activeElement === focused || doc.activeElement === doc.body)
    ) {
      anchor.focus({ preventScroll: true });
    }
  };

  return (
    <Portal
      /**
       * A click on plain text of the panel keeps focus in the panel, so Escape
       * still reaches it.
       */
      tabIndex={-1}
      {...panelProps}
      container={anchor.ownerDocument.body}
      ref={panelRef}
      data-side={actualSide}
      style={{
        ...style,
        position: strategy,
        left: x,
        top: y,
        zIndex: raisedZIndex ?? style?.zIndex,
      }}
      onKeyDown={handleKeyDown}
      onClickCapture={(event) => {
        markInsideClick(event);
        onClickCapture?.(event);
      }}
    />
  );
});

Panel.displayName = 'Popup.Panel';

export const Popup = forwardRef<HTMLDivElement, PopupProps>(
  ({ anchor, isOpen, ...props }, ref) =>
    isOpen && anchor ? <Panel {...props} anchor={anchor} ref={ref} /> : null
);

Popup.displayName = 'Popup';
