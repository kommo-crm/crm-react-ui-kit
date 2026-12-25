import React, { useState } from 'react';

import { Modal, ModalSmallTheme } from '@ui-kit/components/Modal';
import { SideModal, SideModalTheme } from '@ui-kit/components/SideModal';

import '@ui-kit/stylesheets/theme.css';

export const ModalPlayground = () => {
  const [isOpen, setIsOpen] = useState(false);

  const handleOpenChange = (nextIsOpen: boolean) => setIsOpen(nextIsOpen);

  return (
    <>
      <button onClick={() => setIsOpen(true)}>Open window</button>

      <Modal.Root
        theme={ModalSmallTheme}
        isOpen={isOpen}
        onOpenChange={handleOpenChange}
      >
        <Modal.Dialog aria-label="Window">Text</Modal.Dialog>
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

      <SideModal.Root
        theme={SideModalTheme}
        isOpen={isOpen}
        onOpenChange={handleOpenChange}
      >
        <SideModal.Dialog aria-label="Window">
          <SideModal.CloseCrossButton aria-label="Close" />
          <SideModal.Content>
            {/* eslint-disable-next-line jsx-a11y/no-autofocus */}
            <input aria-label="Field" autoFocus />
          </SideModal.Content>
        </SideModal.Dialog>
      </SideModal.Root>
    </>
  );
};
