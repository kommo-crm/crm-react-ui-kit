import { type ReactNode } from 'react';

import { type SuccessModalDialogThemeType } from '../../SuccessModal.themes';

export interface ShowSuccessModalOptions {
  /**
   * Name of the modal, shown under the icon.
   */
  title: ReactNode;
  /**
   * Text under the title. There is no text without it.
   */
  description?: ReactNode;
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
   * @default SuccessModalDialogTheme
   */
  dialogTheme?: SuccessModalDialogThemeType;
}
