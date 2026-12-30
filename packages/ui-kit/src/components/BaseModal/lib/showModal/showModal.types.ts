import { type ModalChangeDetails } from '@ui-kit/components/CoreModal';

import { type BaseModalDialogThemeType } from '../../components/Dialog';

/**
 * Props that `showModal` passes to the window itself.
 */
export interface ShownModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean, details: ModalChangeDetails) => void;
}

/**
 * Overlay with a spinner that is shown while the code of a window created with
 * `React.lazy` is loading.
 */
export interface ShowModalOptions {
  /**
   * The same theme as of `Dialog` of the window. Only the keys of the overlay,
   * the spinner and `z-index` are used.
   * @default BaseModalDialogTheme
   */
  'theme'?: BaseModalDialogThemeType;
  /**
   * Name of the window for a screen reader while its code is loading.
   */
  'aria-label'?: string;
}

/**
 * Settles when the window is closed, without waiting for the exit animation:
 * with `true` after the reason `accept` and with `false` after any other. If the
 * window can't be loaded or rendered, it is rejected with the error.
 */
export interface OpenedModal extends Promise<boolean> {
  /**
   * Closes the window from the code. The promise gives `false`.
   */
  close: () => void;
}
