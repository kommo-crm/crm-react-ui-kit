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
  /**
   * Is the value of the item invalid. Highlights the term and the hint
   * with the error color, shows `invalidDescription`.
   *
   * @default false
   */
  isInvalid?: boolean;
  /**
   * Error text. Shown in the tooltip next to the control
   * when `isInvalid` is set.
   */
  invalidDescription?: string;
  /**
   * Shows the error tooltip with `invalidDescription` next to the control.
   * Overrides `shouldShowErrorTooltip` of the list.
   *
   * If omitted, the value of the list is used.
   */
  shouldShowErrorTooltip?: boolean;
}
