import React, { useContext, useRef, useState } from 'react';

import { usePresence } from './hooks';

import {
  type CoreModalRootProps,
  type ModalChangeReason,
} from './CoreModal.props';
import { CoreModalProvider, DISPLAY_NAME } from './CoreModal.context';
import { ModalLoaderContext } from './CoreModal.loader';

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
    onOpenChange,
    children,
  } = props;

  const { current: isControlled } = useRef(isOpenProp !== undefined);
  const [ownIsOpen, setOwnIsOpen] = useState(isDefaultOpen);

  const isOpen = isControlled ? Boolean(isOpenProp) : ownIsOpen;

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const loaderShownAtRef = useContext(ModalLoaderContext);

  const [overlayNode, setOverlayNode] = useState<HTMLDivElement | null>(null);
  const [titleId, setTitleId] = useState<string>();
  const [descriptionId, setDescriptionId] = useState<string>();

  const isPresent = usePresence(isOpen, () => [overlayNode, dialogRef.current]);

  const handleCloseRequest = (reason: ModalChangeReason) => {
    if (!isControlled) {
      setOwnIsOpen(false);
    }

    onOpenChange?.(false, { reason });
  };

  return (
    <CoreModalProvider
      isOpen={isOpen}
      isPresent={isPresent}
      dialogRef={dialogRef}
      loaderShownAtRef={loaderShownAtRef}
      overlayNode={overlayNode}
      titleId={titleId}
      descriptionId={descriptionId}
      setOverlayNode={setOverlayNode}
      setTitleId={setTitleId}
      setDescriptionId={setDescriptionId}
      onCloseRequest={handleCloseRequest}
    >
      <ModalLoaderContext.Provider value={null}>
        {children}
      </ModalLoaderContext.Provider>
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
