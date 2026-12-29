import React, { useState } from 'react';

import { Modal, ModalDialogSmallTheme } from '@ui-kit/components/Modal';

import '@ui-kit/stylesheets/theme.css';

import { showConfirmModal } from '..';

/**
 * A window that asks for a confirmation through the method.
 */
export const ShowConfirmModalPlayground = () => {
  const [isOpen, setIsOpen] = useState(false);

  const handleOpenChange = (nextIsOpen: boolean) => setIsOpen(nextIsOpen);

  const handleClick = () => {
    showConfirmModal({
      title: 'Discard the changes?',
      acceptText: 'Discard',
      cancelText: 'Stay',
      closeLabel: 'Close',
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
