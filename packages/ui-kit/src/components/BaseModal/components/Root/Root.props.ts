import { type CoreModalRootProps } from '@ui-kit/components/CoreModal';

import { type BaseModalThemeType } from '../../BaseModal.themes';

export interface BaseModalRootProps extends CoreModalRootProps {
  /**
   * Object with CSS theme properties.
   */
  theme: BaseModalThemeType;
}
