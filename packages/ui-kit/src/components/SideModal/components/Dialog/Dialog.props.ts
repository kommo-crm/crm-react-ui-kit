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
  /**
   * Shows a loader instead of the panel, the children are not mounted. Works
   * until the panel is shown for the first time, then it is ignored.
   * @default false
   */
  isLoading?: boolean;
}
