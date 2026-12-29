import { type ReactNode } from 'react';

import { type ConfirmModalDialogThemeType } from '../../ConfirmModal.themes';

export interface ShowConfirmModalOptions {
  /**
   * Name of the modal, shown in the header.
   */
  title: ReactNode;
  /**
   * Text under the title. There is no text without it.
   */
  description?: ReactNode;
  /**
   * Text of the main button.
   */
  acceptText: string;
  /**
   * Text of the button that closes the modal without the action.
   */
  cancelText: string;
  /**
   * Label of the cross for a screen reader.
   */
  closeLabel: string;
  /**
   * The action can't be undone: the main button is red.
   * @default false
   */
  isDanger?: boolean;
  /**
   * Action of the main button. Until the promise settles, the button shows
   * a loader and the modal doesn't close.
   */
  onAccept?: () => void | Promise<unknown>;
  /**
   * Theme of `Dialog`: the overlay and the window.
   * @default ConfirmModalDialogTheme
   */
  dialogTheme?: ConfirmModalDialogThemeType;
}
