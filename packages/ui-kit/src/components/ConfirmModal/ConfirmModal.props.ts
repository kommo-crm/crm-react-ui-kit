import { type ReactNode } from 'react';

import { type AcceptAction } from '@ui-kit/components/CoreModal';
import { type ReadyModalRootProps } from '@ui-kit/components/CoreModal/CoreModal.props';
import { type ModalRootProps } from '@ui-kit/components/Modal';

import { type ConfirmModalDialogThemeType } from './ConfirmModal.themes';

export type ConfirmModalRootProps = ModalRootProps;

export interface ConfirmModalWindowProps {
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
   * Action of the main button. While its promise is pending, the button shows
   * a loader. `false` and an error leave the modal open.
   */
  onAccept?: AcceptAction;
  /**
   * Theme of `Dialog`: the overlay and the window.
   * @default ConfirmModalDialogTheme
   */
  dialogTheme?: ConfirmModalDialogThemeType;
}

/**
 * Props of the ready window. A window with another content is built from the
 * parts.
 */
export type ConfirmModalProps = ReadyModalRootProps & ConfirmModalWindowProps;
