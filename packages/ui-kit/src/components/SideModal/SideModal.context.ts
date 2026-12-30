import { createComponentContext } from '@ui-kit/lib/react';

export interface SideModalContextProps {
  /**
   * Whether `SideModal.CrossCloseButton` is rendered: the panel leaves room
   * for it on a narrow screen.
   */
  hasCrossCloseButton: boolean | undefined;
  setHasCrossCloseButton: (hasCrossCloseButton: boolean | undefined) => void;
}

const DISPLAY_NAME = 'SideModal';

const [SideModalProvider, useSideModalContext] =
  createComponentContext<SideModalContextProps>(DISPLAY_NAME);

export { DISPLAY_NAME, SideModalProvider, useSideModalContext };
