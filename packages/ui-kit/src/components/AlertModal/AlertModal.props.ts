import { type CoreModalRootProps } from '@ui-kit/components/CoreModal';
import { type ModalThemeType } from '@ui-kit/components/Modal';

export type AlertModalRootProps = CoreModalRootProps & {
  /**
   * Object with CSS theme properties.
   */
  theme: ModalThemeType;
};
