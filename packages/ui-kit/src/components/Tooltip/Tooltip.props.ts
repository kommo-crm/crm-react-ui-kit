import type { MutableRefObject, ReactNode } from 'react';

export interface TooltipRootProps {
  /**
   * `Tooltip.Trigger` and `Tooltip.Portal`.
   */
  children?: ReactNode;
  /**
   * Controlled open state.
   */
  isOpen?: boolean;
  /**
   * Initial open state in uncontrolled mode.
   *
   * @default false
   */
  isDefaultOpen?: boolean;
  /**
   * Called when the tooltip opens or closes, also when `isDisabled` closes it.
   */
  onOpenChange?: (isOpen: boolean) => void;
  /**
   * Keeps the tooltip closed and closes an open one. Does not block
   * a controlled `isOpen`.
   *
   * @default false
   */
  isDisabled?: boolean;
}

export type TooltipRootContextProps = {
  /**
   * Current open state of the tooltip.
   */
  isOpen: boolean;
  /**
   * Whether the tooltip ignores open requests.
   */
  isDisabled: boolean;
  /**
   * Whether the open state comes from the `isOpen` prop.
   */
  isControlled: boolean;
  /**
   * Requests the tooltip to open or close.
   */
  onOpenChange: (isOpen: boolean) => void;
  /**
   * Set while a pointer is pressed on the content, so the trigger losing focus
   * to it does not close the tooltip.
   */
  isContentPointerDownRef: MutableRefObject<boolean>;
};
