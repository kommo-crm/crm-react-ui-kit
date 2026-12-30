import { type ReactNode } from 'react';

import { type ReadyModalRootProps } from '@ui-kit/components/CoreModal/CoreModal.props';
import { type ModalRootProps } from '@ui-kit/components/Modal';

import { type AlertModalDialogThemeType } from './AlertModal.themes';

export type AlertModalRootProps = ModalRootProps;

export interface AlertModalWindowProps {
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
   * Theme of `Dialog`: the overlay and the window.
   * @default AlertModalDialogTheme
   */
  dialogTheme?: AlertModalDialogThemeType;
}

/**
 * Props of the ready window. A window with another content is built from the
 * parts.
 */
export type AlertModalProps = ReadyModalRootProps & AlertModalWindowProps;
