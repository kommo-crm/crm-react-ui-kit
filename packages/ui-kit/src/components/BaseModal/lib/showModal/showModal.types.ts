import { type ModalChangeDetails } from '@ui-kit/components/CoreModal';

import { type BaseModalDialogThemeType } from '../../components/Dialog';

/**
 * Props that `showModal` passes to the window itself.
 */
export interface ShownModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean, details: ModalChangeDetails) => void;
}

export interface ShowModalOptions {
  /**
   * The same theme as of `Dialog` of the window, for the overlay with a spinner
   * that is shown while the code of a window created with `React.lazy` is
   * loading. Only the keys of the overlay, the spinner and `z-index` are used.
   * @default BaseModalDialogTheme
   */
  'theme'?: BaseModalDialogThemeType;
  /**
   * Name of the window for a screen reader while its code is loading.
   */
  'aria-label'?: string;
  /**
   * Called when the user closes the window with the cross, a button, Escape or
   * a click on the overlay. With `false` the window stays open. The reasons
   * `accept` and `page-change` and `close()` don't ask.
   */
  'onCloseRequest'?: () => boolean;
  /**
   * Called once when the window is closed, whatever has closed it, after the
   * callbacks of the window itself. Doesn't wait for the exit animation.
   */
  'onClose'?: () => void;
}

/**
 * Window opened by `showModal`.
 */
export interface OpenedModal {
  /**
   * Closes the window without asking `onCloseRequest`. Repeated calls do nothing.
   */
  close: () => void;
}
