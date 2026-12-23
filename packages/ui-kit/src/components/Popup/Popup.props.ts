import type { ComponentPropsWithoutRef } from 'react';

import type { LayerCloseReason } from '@ui-kit/lib/layers/pageLayers.types';

export type PopupSide = 'top' | 'bottom';
export type PopupAlign = 'start' | 'center';

export interface PopupProps extends ComponentPropsWithoutRef<'div'> {
  /**
   * Trigger element. The panel mounts once the anchor is available.
   */
  anchor: HTMLElement | null;
  /**
   * Whether the owner has opened the panel.
   */
  isOpen: boolean;
  /**
   * Called when the topmost panel receives a dismissal request.
   */
  onRequestClose: (reason: LayerCloseReason) => void;
  /**
   * Preferred side of the trigger.
   * @default 'bottom'
   */
  side?: PopupSide;
  /**
   * Alignment relative to the trigger.
   * @default 'start'
   */
  align?: PopupAlign;
  /**
   * Gap in CSS pixels. Defaults to the computed scroll-margin-top of the panel.
   */
  gap?: number;
  /**
   * Use flip to change sides as space changes, or scroll to reveal the panel on opening.
   * @default 'flip'
   */
  overflowBehavior?: 'flip' | 'scroll';
}
