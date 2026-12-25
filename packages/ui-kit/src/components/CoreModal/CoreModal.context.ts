import { type MutableRefObject } from 'react';

import { createComponentContext } from '@ui-kit/lib/react';

import { type ModalChangeReason } from './CoreModal.props';

export interface CoreModalContextProps {
  /**
   * Requested state.
   */
  isOpen: boolean;
  /**
   * Whether the modal is mounted: it stays so until the exit animation ends.
   */
  isPresent: boolean;
  dialogRef: MutableRefObject<HTMLDivElement | null>;
  /**
   * When the loader that the modal has replaced appeared, if there was one.
   */
  loaderShownAtRef: MutableRefObject<number | null> | null;
  overlayNode: HTMLDivElement | null;
  titleId: string | undefined;
  descriptionId: string | undefined;
  setOverlayNode: (node: HTMLDivElement | null) => void;
  setTitleId: (id: string | undefined) => void;
  setDescriptionId: (id: string | undefined) => void;
  onCloseRequest: (reason: ModalChangeReason) => void;
}

const DISPLAY_NAME = 'CoreModal';

const [CoreModalProvider, useCoreModalContext] =
  createComponentContext<CoreModalContextProps>(DISPLAY_NAME);

export { CoreModalProvider, DISPLAY_NAME, useCoreModalContext };
