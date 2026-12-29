import { type BaseModalDialogProps } from '@ui-kit/components/BaseModal';

import { type ModalDialogThemeType } from './Dialog.themes';

/**
 * `className`, `ref` and the rest go to the window, not to the overlay.
 */
export interface ModalDialogProps extends Omit<BaseModalDialogProps, 'theme'> {
  /**
   * `ModalDialogSmallTheme`, `ModalDialogMediumTheme` or
   * `ModalDialogLargeTheme`.
   */
  theme: ModalDialogThemeType;
}
