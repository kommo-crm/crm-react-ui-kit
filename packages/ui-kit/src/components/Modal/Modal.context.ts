import { createComponentContext } from '@ui-kit/lib/react';

export interface ModalContextProps {
  /**
   * Whether `Modal.CloseCrossButton` is rendered: the header leaves room for it.
   */
  hasCloseCrossButton: boolean | undefined;
  /**
   * Whether `Modal.HeaderActions` is rendered: the subheading stands further
   * from the header.
   */
  hasHeaderActions: boolean | undefined;
  setHasCloseCrossButton: (hasCloseCrossButton: boolean | undefined) => void;
  setHasHeaderActions: (hasHeaderActions: boolean | undefined) => void;
}

const DISPLAY_NAME = 'Modal';

const [ModalProvider, useModalContext] =
  createComponentContext<ModalContextProps>(DISPLAY_NAME);

export { DISPLAY_NAME, ModalProvider, useModalContext };
