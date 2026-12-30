import type { ReactNode } from 'react';

export interface TooltipPortalProps {
  /**
   * `Tooltip.Content`.
   */
  children?: ReactNode;
  /**
   * Element the tooltip is mounted into.
   *
   * @default document.body
   */
  container?: HTMLElement | null;
}
