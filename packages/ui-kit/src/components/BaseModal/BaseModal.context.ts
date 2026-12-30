import { createComponentContext } from '@ui-kit/lib/react';

export interface BaseModalDialogContextProps {
  /**
   * Centers the window that doesn't do it itself.
   */
  center: () => void;
}

const DISPLAY_NAME = 'BaseModal.Dialog';

const [BaseModalDialogProvider, useBaseModalDialogContext] =
  createComponentContext<BaseModalDialogContextProps>(DISPLAY_NAME);

export { BaseModalDialogProvider, useBaseModalDialogContext };
