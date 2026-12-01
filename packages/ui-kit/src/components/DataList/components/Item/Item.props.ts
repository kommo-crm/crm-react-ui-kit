import React from 'react';

type NativeDivAttributes = React.DetailedHTMLProps<
  React.HTMLAttributes<HTMLDivElement>,
  HTMLDivElement
>;

export type ItemAlign = 'start' | 'center';

export interface ItemProps extends NativeDivAttributes {
  /**
   * Vertical alignment of the term relative to the value.
   *
   * @default 'start'
   */
  align?: ItemAlign;
  /**
   * Is the item disabled. Dims the term and the hint, the control
   * should be disabled by the consumer.
   *
   * @default false
   */
  isDisabled?: boolean;
}
