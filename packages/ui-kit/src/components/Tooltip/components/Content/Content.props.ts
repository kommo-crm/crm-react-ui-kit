import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import type { TooltipContentThemeType } from './Content.themes';

export interface TooltipContentProps extends ComponentPropsWithoutRef<'div'> {
  /**
   * Object with CSS theme properties.
   */
  theme: TooltipContentThemeType;
  /**
   * Side of the trigger the tooltip opens on. The opposite one is used when
   * there is no room.
   *
   * @default 'top'
   */
  side?: 'top' | 'right' | 'bottom' | 'left';
  /**
   * Text of the tooltip and `Tooltip.Arrow`. A link inside works with
   * a pointer only: the keyboard focus does not reach the content.
   */
  children: ReactNode;
  /**
   * Area the tooltip stays inside.
   *
   * @default viewport
   */
  collisionBoundary?: Element | null | Array<Element | null>;
  /**
   * Renders the single child element instead of its own `div`.
   *
   * @default false
   */
  asChild?: boolean;
}
