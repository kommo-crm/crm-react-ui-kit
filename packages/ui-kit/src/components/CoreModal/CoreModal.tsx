import React, {
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import { useCloseOnPageChange, usePresence } from './hooks';

import {
  type CoreModalRootProps,
  type ModalChangeReason,
} from './CoreModal.props';
import { CoreModalProvider, DISPLAY_NAME } from './CoreModal.context';
import { ModalPresenceContext } from './CoreModal.presence';
import { SharedOverlayContext } from './CoreModal.sharedOverlay';

import { Close } from './components/Close';
import { Description } from './components/Description';
import { Dialog } from './components/Dialog';
import { Overlay } from './components/Overlay';
import { Portal } from './components/Portal';
import { Title } from './components/Title';

const Root = (props: CoreModalRootProps) => {
  const {
    isOpen: isOpenProp,
    isDefaultOpen = false,
    isCloseOnPageChangeEnabled = true,
    onOpenChange,
    children,
  } = props;

  const { current: isControlled } = useRef(isOpenProp !== undefined);
  const [ownIsOpen, setOwnIsOpen] = useState(isDefaultOpen);

  const isOpen = isControlled ? Boolean(isOpenProp) : ownIsOpen;

  const modalId = useId();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const presence = useContext(ModalPresenceContext);
  const sharedOverlay = useContext(SharedOverlayContext);

  const [overlayNode, setOverlayNode] = useState<HTMLDivElement | null>(null);
  const [titleId, setTitleId] = useState<string>();
  const [descriptionId, setDescriptionId] = useState<string>();

  const isPresent = usePresence(isOpen, overlayNode, dialogRef);

  useLayoutEffect(() => {
    return isPresent ? presence?.add() : undefined;
  }, [isPresent, presence]);

  const handleCloseRequest = (reason: ModalChangeReason) => {
    if (!isControlled) {
      setOwnIsOpen(false);
    }

    onOpenChange?.(false, { reason });
  };

  useCloseOnPageChange({
    isEnabled: isOpen && isCloseOnPageChangeEnabled,
    onCloseRequest: handleCloseRequest,
  });

  return (
    <CoreModalProvider
      isOpen={isOpen}
      isPresent={isPresent}
      modalId={modalId}
      dialogRef={dialogRef}
      sharedOverlay={sharedOverlay}
      overlayNode={overlayNode}
      titleId={titleId}
      descriptionId={descriptionId}
      setOverlayNode={setOverlayNode}
      setTitleId={setTitleId}
      setDescriptionId={setDescriptionId}
      onCloseRequest={handleCloseRequest}
    >
      <SharedOverlayContext.Provider value={null}>
        {children}
      </SharedOverlayContext.Provider>
    </CoreModalProvider>
  );
};

Root.displayName = `${DISPLAY_NAME}.Root`;

/**
 * Behaviour of a modal without any styles: state, layer, focus, mounting and
 * accessibility. The other modals are built on it.
 */
export const CoreModal = {
  Root,
  Portal,
  Overlay,
  Dialog,
  Title,
  Description,
  Close,
};
