import { type CoreModalDialogProps } from '@ui-kit/components/CoreModal';

import { type SideModalDialogThemeType } from './Dialog.themes';

/**
 * `className`, `ref` and the rest go to the panel, not to the overlay.
 */
export interface SideModalDialogProps extends CoreModalDialogProps {
  /**
   * Object with CSS theme properties of the overlay and the panel.
   */
  theme: SideModalDialogThemeType;
}
