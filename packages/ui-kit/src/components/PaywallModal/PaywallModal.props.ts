import { type BaseModalCloseProps } from '@ui-kit/components/BaseModal';
import { type CoreModalRootProps } from '@ui-kit/components/CoreModal';

import { type PaywallModalThemeType } from './PaywallModal.themes';

export interface PaywallModalRootProps extends CoreModalRootProps {
  /**
   * `PaywallModalSmallTheme` for a text, `PaywallModalLargeTheme` for a window
   * with `Content` and `AsideContent`.
   */
  theme: PaywallModalThemeType;
}

export type PaywallModalCloseProps = BaseModalCloseProps;
