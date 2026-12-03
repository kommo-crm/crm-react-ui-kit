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
   * Is the item disabled. Dims the term, the control should be disabled
   * by the consumer.
   *
   * @default false
   */
  isDisabled?: boolean;
  /**
   * Is the value of the item invalid. Highlights the term
   * with the error color, the control should be marked by the consumer.
   *
   * @default false
   */
  isInvalid?: boolean;
}
