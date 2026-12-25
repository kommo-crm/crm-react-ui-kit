import { type ReactNode } from 'react';

import { type ModalThemeType } from '@ui-kit/components/Modal';

export interface ShowAlertModalOptions {
  /**
   * Name of the modal, shown in the header.
   */
  title: ReactNode;
  /**
   * Text under the title. There is no text without it.
   */
  description?: ReactNode;
  /**
   * Text of the button that closes the modal.
   */
  acceptText: string;
  /**
   * Label of the cross for a screen reader.
   */
  closeLabel: string;
  /**
   * Colours and sizes of the modal.
   * @default AlertModalTheme
   */
  theme?: ModalThemeType;
}
