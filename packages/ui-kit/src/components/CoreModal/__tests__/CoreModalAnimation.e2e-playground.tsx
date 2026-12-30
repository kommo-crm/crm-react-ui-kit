import React, { useState } from 'react';

import { Modal, ModalDialogSmallTheme } from '@ui-kit/components/Modal';
import {
  SideModal,
  SideModalCrossCloseButtonTheme,
  SideModalContentTheme,
  SideModalDialogTheme,
} from '@ui-kit/components/SideModal';

import '@ui-kit/stylesheets/theme.css';

export const ModalPlayground = () => {
  const [isOpen, setIsOpen] = useState(false);

  const handleOpenChange = (nextIsOpen: boolean) => setIsOpen(nextIsOpen);

  return (
    <>
      <button onClick={() => setIsOpen(true)}>Open window</button>

      <Modal.Root isOpen={isOpen} onOpenChange={handleOpenChange}>
        <Modal.Dialog theme={ModalDialogSmallTheme} aria-label="Window">
          Text
        </Modal.Dialog>
      </Modal.Root>
    </>
  );
};

export const SideModalPlayground = () => {
  const [isOpen, setIsOpen] = useState(false);

  const handleOpenChange = (nextIsOpen: boolean) => setIsOpen(nextIsOpen);

  return (
    <>
      <button onClick={() => setIsOpen(true)}>Open window</button>

      <SideModal.Root isOpen={isOpen} onOpenChange={handleOpenChange}>
        <SideModal.Dialog theme={SideModalDialogTheme} aria-label="Window">
          <SideModal.CrossCloseButton
            theme={SideModalCrossCloseButtonTheme}
            aria-label="Close"
          />
          <SideModal.Content theme={SideModalContentTheme}>
            {/* eslint-disable-next-line jsx-a11y/no-autofocus */}
            <input aria-label="Field" autoFocus />
          </SideModal.Content>
        </SideModal.Dialog>
      </SideModal.Root>
    </>
  );
};
