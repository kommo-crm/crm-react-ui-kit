import type { ComponentPropsWithoutRef } from 'react';

import type { LayerCloseReason } from '@ui-kit/lib/layers/pageLayers';

export type PopupSide = 'top' | 'bottom';
export type PopupAlign = 'start' | 'center';

export interface PopupProps extends ComponentPropsWithoutRef<'div'> {
  /**
   * DOM-элемент триггера. При null панель ждёт появления якоря.
   */
  anchor: HTMLElement | null;
  /**
   * Флаг, разрешил ли владелец показать панель.
   */
  isOpen: boolean;
  /**
   * Колбэк на запрос закрытия верхней панели.
   */
  onRequestClose: (reason: LayerCloseReason) => void;
  /**
   * Предпочтительная сторона относительно триггера, по умолчанию bottom.
   */
  side?: PopupSide;
  /**
   * Выравнивание по триггеру, по умолчанию start.
   */
  align?: PopupAlign;
  /**
   * Отступ в пикселях. По умолчанию читается из scroll-margin-top панели.
   */
  gap?: number;
  /**
   * Режим у края: flip меняет сторону, scroll прокручивает предков при открытии.
   */
  overflowBehavior?: 'flip' | 'scroll';
}
