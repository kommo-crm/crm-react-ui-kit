import { type DOMAttributes } from 'react';

export type DismissReason = 'escape' | 'outside-click';

export interface DismissableLayerOptions {
  /**
   * Pass `false` while the exit animation plays.
   * @default true
   */
  isOpen?: boolean;
  /**
   * Only clicks on this element count as outside clicks. What lies on it next
   * to the layer, like a scrollbar, doesn't.
   * Without it, any click outside the layer does.
   */
  outsideElement?: HTMLElement | null;
  /**
   * Closes the layer on Escape and on an outside click. With `false` it stays
   * in the stack, so the layer below doesn't get these actions either.
   * @default true
   */
  isDismissEnabled?: boolean;
  /**
   * Called when the layer has to close.
   */
  onDismiss: (reason: DismissReason) => void;
}

export type DismissableLayerProps = Pick<
  DOMAttributes<HTMLElement>,
  'onPointerDownCapture'
>;
