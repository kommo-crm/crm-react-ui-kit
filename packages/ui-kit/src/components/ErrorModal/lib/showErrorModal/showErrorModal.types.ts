import { type ReactNode } from 'react';

import { type ErrorModalDialogThemeType } from '../../ErrorModal.themes';

export interface ShowErrorModalOptions {
  /**
   * Text of the error.
   */
  title: ReactNode;
  /**
   * Label of the cross for a screen reader.
   */
  closeLabel: string;
  /**
   * Text of the button. There is no button without it.
   */
  actionText?: string;
  /**
   * Called by the button when the modal is already closing.
   */
  onAction?: () => void;
  /**
   * Theme of `Dialog`: the overlay and the window.
   * @default ErrorModalDialogTheme
   */
  dialogTheme?: ErrorModalDialogThemeType;
}
