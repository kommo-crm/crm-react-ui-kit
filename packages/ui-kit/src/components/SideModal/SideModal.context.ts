import { createComponentContext } from '@ui-kit/lib/react';

export interface SideModalContextProps {
  themeClassName: string;
  /**
   * Whether `SideModal.CloseCrossButton` is rendered: the panel leaves room
   * for it on a narrow screen.
   */
  hasCloseCrossButton: boolean | undefined;
  setHasCloseCrossButton: (hasCloseCrossButton: boolean | undefined) => void;
}

const DISPLAY_NAME = 'SideModal';

const [SideModalProvider, useSideModalContext] =
  createComponentContext<SideModalContextProps>(DISPLAY_NAME);

export { DISPLAY_NAME, SideModalProvider, useSideModalContext };
