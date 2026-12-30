import { type ReactNode } from 'react';

import { type ReadyModalRootProps } from '@ui-kit/components/CoreModal/CoreModal.props';
import { type ModalRootProps } from '@ui-kit/components/Modal';

import { type ErrorModalDialogThemeType } from './ErrorModal.themes';

export type ErrorModalRootProps = ModalRootProps;

export interface ErrorModalWindowProps {
  /**
   * Text of the error.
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
   * @default ErrorModalDialogTheme
   */
  dialogTheme?: ErrorModalDialogThemeType;
}

/**
 * Props of the ready window. A window with another content is built from the
 * parts.
 */
export type ErrorModalProps = ReadyModalRootProps & ErrorModalWindowProps;
