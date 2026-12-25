import { type CoreModalRootProps } from '@ui-kit/components/CoreModal';

import { type SuccessModalThemeType } from './SuccessModal.themes';

export interface SuccessModalRootProps extends CoreModalRootProps {
  /**
   * Object with CSS theme properties.
   */
  theme: SuccessModalThemeType;
}
