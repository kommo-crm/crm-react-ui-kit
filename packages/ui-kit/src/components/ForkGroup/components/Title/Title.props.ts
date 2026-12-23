import type { ComponentPropsWithoutRef, ReactNode } from 'react';

export interface TitleProps extends ComponentPropsWithoutRef<'span'> {
  /**
   * Labels the action and may include a non-interactive badge. Each child
   * becomes a separate item and the last one aligns to the end of the line
   * while it fits, so wrap formatted text in one element:
   * `<span>Plan <strong>Pro</strong></span><Badge>New</Badge>`.
   */
  children?: ReactNode;
}
