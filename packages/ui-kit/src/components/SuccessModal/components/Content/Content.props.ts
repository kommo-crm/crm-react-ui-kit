import { type ModalContentProps } from '@ui-kit/components/Modal';

import { type SuccessModalContentThemeType } from './Content.themes';

export interface SuccessModalContentProps extends ModalContentProps {
  /**
   * Object with CSS theme properties.
   */
  theme: SuccessModalContentThemeType;
}
