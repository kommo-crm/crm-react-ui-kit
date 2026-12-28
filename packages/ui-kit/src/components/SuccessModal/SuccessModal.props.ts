import { type CoreModalRootProps } from '@ui-kit/components/CoreModal';

import { type SuccessModalThemeType } from './SuccessModal.themes';

export type SuccessModalRootProps = CoreModalRootProps & {
  /**
   * Object with CSS theme properties.
   */
  theme: SuccessModalThemeType;
};
