import React, { useState } from 'react';

import { ConfirmModal } from '@ui-kit/components/ConfirmModal';
import { Modal, ModalDialogSmallTheme } from '@ui-kit/components/Modal';

import '@ui-kit/stylesheets/theme.css';

import { showModal } from '..';

interface ShowModalPlaygroundProps {
  onAccept?: () => Promise<unknown>;
}

/**
 * A window that asks for a confirmation through the method.
 */
export const ShowModalPlayground = ({ onAccept }: ShowModalPlaygroundProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleOpenChange = (nextIsOpen: boolean) => setIsOpen(nextIsOpen);

  const handleClick = () => {
    showModal(ConfirmModal, {
      title: 'Discard the changes?',
      acceptText: 'Discard',
      cancelText: 'Stay',
      closeLabel: 'Close',
      onAccept,
    });
  };

  return (
    <>
      <button onClick={() => setIsOpen(true)}>Open form</button>

      <Modal.Root isOpen={isOpen} onOpenChange={handleOpenChange}>
        <Modal.Dialog theme={ModalDialogSmallTheme} aria-label="Form">
          <button onClick={handleClick}>Ask</button>
        </Modal.Dialog>
      </Modal.Root>
    </>
  );
};

/**
 * The action of the window fails.
 */
export const FailingActionPlayground = () => (
  <ShowModalPlayground
    onAccept={() => Promise.reject(new Error('No connection'))}
  />
);
