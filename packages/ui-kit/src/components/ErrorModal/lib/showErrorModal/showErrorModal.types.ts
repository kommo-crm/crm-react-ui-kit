import { type ReactNode } from 'react';

import { type ModalThemeType } from '@ui-kit/components/Modal';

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
   * Colours and sizes of the modal.
   * @default ErrorModalTheme
   */
  theme?: ModalThemeType;
}
