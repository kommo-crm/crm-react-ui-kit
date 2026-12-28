import { type CoreModalRootProps } from '@ui-kit/components/CoreModal';

import { type BaseModalThemeType } from '../../BaseModal.themes';

export type BaseModalRootProps = CoreModalRootProps & {
  /**
   * Object with CSS theme properties.
   */
  theme: BaseModalThemeType;
};
