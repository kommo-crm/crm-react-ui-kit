import { type ReactNode } from 'react';

import { type ReadyModalRootProps } from '@ui-kit/components/CoreModal/CoreModal.props';
import { type ModalRootProps } from '@ui-kit/components/Modal';

import { type SuccessModalDialogThemeType } from './SuccessModal.themes';

export type SuccessModalRootProps = ModalRootProps;

export interface SuccessModalWindowProps {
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
   * Text of the button that closes the modal. There is no button without it.
   */
  actionText?: string;
  /**
   * Called by the button after `onOpenChange`.
   */
  onAction?: () => void;
  /**
   * Theme of `Dialog`: the overlay and the window.
   * @default SuccessModalDialogTheme
   */
  dialogTheme?: SuccessModalDialogThemeType;
}

/**
 * Props of the ready window. A window with another content is built from the
 * parts.
 */
export type SuccessModalProps = ReadyModalRootProps & SuccessModalWindowProps;
