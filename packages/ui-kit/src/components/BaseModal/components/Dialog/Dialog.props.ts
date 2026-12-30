import { type CoreModalDialogProps } from '@ui-kit/components/CoreModal';

import { type BaseModalDialogThemeType } from './Dialog.themes';

/**
 * `className`, `ref` and the rest go to the container, not to the overlay.
 */
export interface BaseModalDialogProps extends CoreModalDialogProps {
  /**
   * Object with CSS theme properties of the overlay and the window.
   */
  theme: BaseModalDialogThemeType;
  /**
   * Shows a loader instead of the window, the children are not mounted. Works
   * until the window is shown for the first time, then it is ignored.
   * @default false
   */
  isLoading?: boolean;
  /**
   * Keeps the window in the center when its height changes. With `false` the
   * window is centered on opening and on a resize of the page, and then it grows
   * and shrinks only from below.
   * @default true
   */
  isAutoCentered?: boolean;
}
