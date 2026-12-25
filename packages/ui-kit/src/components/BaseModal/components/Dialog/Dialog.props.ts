import { type CoreModalDialogProps } from '@ui-kit/components/CoreModal';

/**
 * `className`, `ref` and the rest go to the container, not to the overlay.
 */
export interface BaseModalDialogProps extends CoreModalDialogProps {
  /**
   * Shows a loader instead of the window, the children are not mounted. Works
   * until the window is shown for the first time, then it is ignored.
   * @default false
   */
  isLoading?: boolean;
}
