import { type BaseModalDialogProps } from '@ui-kit/components/BaseModal';

import { type PaywallModalDialogThemeType } from './Dialog.themes';

/**
 * `className`, `ref` and the rest go to the window, not to the overlay.
 */
export interface PaywallModalDialogProps
  extends Omit<BaseModalDialogProps, 'theme'> {
  /**
   * `PaywallModalDialogSmallTheme` for a text, `PaywallModalDialogLargeTheme`
   * for a window with `Content` and `AsideContent`.
   */
  theme: PaywallModalDialogThemeType;
}
