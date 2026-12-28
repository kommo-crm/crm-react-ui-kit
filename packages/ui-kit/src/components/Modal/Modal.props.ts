import { type BaseModalCloseProps } from '@ui-kit/components/BaseModal';
import { type CoreModalRootProps } from '@ui-kit/components/CoreModal';

import { type ModalThemeType } from './Modal.themes';

export type ModalRootProps = CoreModalRootProps & {
  /**
   * `ModalSmallTheme`, `ModalMediumTheme` or `ModalLargeTheme`.
   */
  theme: ModalThemeType;
};

export type ModalCloseProps = BaseModalCloseProps;
