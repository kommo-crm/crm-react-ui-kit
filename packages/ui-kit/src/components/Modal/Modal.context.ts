import { createComponentContext } from '@ui-kit/lib/react';

export interface ModalContextProps {
  /**
   * Whether `Modal.CrossCloseButton` is rendered: the header leaves room for it.
   */
  hasCrossCloseButton: boolean | undefined;
  /**
   * Whether `Modal.HeaderActions` is rendered: the subheading stands further
   * from the header.
   */
  hasHeaderActions: boolean | undefined;
  setHasCrossCloseButton: (hasCrossCloseButton: boolean | undefined) => void;
  setHasHeaderActions: (hasHeaderActions: boolean | undefined) => void;
}

const DISPLAY_NAME = 'Modal';

const [ModalProvider, useModalContext] =
  createComponentContext<ModalContextProps>(DISPLAY_NAME);

export { DISPLAY_NAME, ModalProvider, useModalContext };
