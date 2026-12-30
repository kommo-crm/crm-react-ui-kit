import { type MutableRefObject } from 'react';

import { createComponentContext } from '@ui-kit/lib/react';

import { type ModalChangeReason } from './CoreModal.props';
import { type SharedOverlay } from './CoreModal.sharedOverlay';

export interface CoreModalContextProps {
  /**
   * Requested state.
   */
  isOpen: boolean;
  /**
   * Whether the modal is mounted: it stays so until the exit animation ends.
   */
  isPresent: boolean;
  modalId: string;
  dialogRef: MutableRefObject<HTMLDivElement | null>;
  /**
   * Overlay of `BaseModal.Suspense`, if the modal stands in it.
   */
  sharedOverlay: SharedOverlay | null;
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
