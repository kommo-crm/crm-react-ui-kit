import { type ReactNode } from 'react';

import { type PaywallModalThemeType } from '../../PaywallModal.themes';

export interface ShowPaywallModalOptions {
  /**
   * Text of the ribbon in the corner. There is no ribbon without it.
   */
  ribbonLabel?: string;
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
   * Called by the main button when the modal is already closing.
   */
  onAccept?: () => void;
  /**
   * Text of the second button. There is only the main one without it.
   */
  cancelText?: string;
  /**
   * Called by the second button when the modal is already closing. Escape and
   * a click on the overlay don't call it.
   */
  onCancel?: () => void;
  /**
   * Colours and sizes of the modal.
   * @default PaywallModalSmallTheme
   */
  theme?: PaywallModalThemeType;
}
