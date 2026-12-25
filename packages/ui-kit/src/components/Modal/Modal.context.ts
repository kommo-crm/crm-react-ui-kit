import { createComponentContext } from '@ui-kit/lib/react';

export interface ModalContextProps {
  /**
   * Whether `Modal.CloseCrossButton` is rendered: the header leaves room for it.
   */
  hasCloseCrossButton: boolean | undefined;
  /**
   * Whether `Modal.AsideContent` is rendered: the dialog leaves room for it.
   */
  hasAsideContent: boolean | undefined;
  setHasCloseCrossButton: (hasCloseCrossButton: boolean | undefined) => void;
  setHasAsideContent: (hasAsideContent: boolean | undefined) => void;
}

const DISPLAY_NAME = 'Modal';

const [ModalProvider, useModalContext] =
  createComponentContext<ModalContextProps>(DISPLAY_NAME);

export { DISPLAY_NAME, ModalProvider, useModalContext };
