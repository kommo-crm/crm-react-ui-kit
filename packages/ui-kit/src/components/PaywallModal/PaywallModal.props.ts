import { type ReactNode } from 'react';

import {
  type BaseModalCloseProps,
  type BaseModalRootProps,
} from '@ui-kit/components/BaseModal';
import { type AcceptAction } from '@ui-kit/components/CoreModal';
import { type ReadyModalRootProps } from '@ui-kit/components/CoreModal/CoreModal.props';

import { type PaywallModalDialogThemeType } from './components/Dialog';

export type PaywallModalRootProps = BaseModalRootProps;

export type PaywallModalCloseProps = BaseModalCloseProps;

export interface PaywallModalWindowProps {
  /**
   * Text of the ribbon in the corner. There is no ribbon without it.
   */
  ribbonText?: string;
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
   * Action of the main button. While its promise is pending, the button shows
   * a loader. `false` and an error leave the modal open.
   */
  onAccept?: AcceptAction;
  /**
   * Text of the second button. There is only the main one without it.
   */
  cancelText?: string;
  /**
   * Called by the second button after `onOpenChange`. Escape and a click on the
   * overlay don't call it.
   */
  onCancel?: () => void;
  /**
   * Theme of `Dialog`: the overlay and the window.
   * @default PaywallModalDialogSmallTheme
   */
  dialogTheme?: PaywallModalDialogThemeType;
}

/**
 * Props of the ready window. A window with another content is built from the
 * parts.
 */
export type PaywallModalProps = ReadyModalRootProps & PaywallModalWindowProps;
