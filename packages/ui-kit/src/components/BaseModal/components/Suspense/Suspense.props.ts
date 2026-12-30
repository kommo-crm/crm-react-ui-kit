import { type ControlledCoreModalRootProps } from '@ui-kit/components/CoreModal';

import { type BaseModalDialogThemeType } from '../Dialog';

export interface BaseModalSuspenseProps {
  /**
   * The same theme as of `Dialog` of the window inside. Only the keys of the
   * overlay, the spinner and `z-index` are used.
   */
  'theme': BaseModalDialogThemeType;
  /**
   * The same state as of the window inside. The children are not rendered
   * until the first opening, so the code of the window is not requested.
   */
  'isOpen': boolean;
  /**
   * Called when the loading is interrupted by Escape or a click on the overlay.
   */
  'onOpenChange': ControlledCoreModalRootProps['onOpenChange'];
  /**
   * Name of the window for a screen reader while its code is loading.
   */
  'aria-label': string;
  /**
   * Window whose code is loaded with `React.lazy`.
   */
  'children': React.ReactNode;
}
