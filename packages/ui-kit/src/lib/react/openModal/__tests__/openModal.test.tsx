import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { act, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';

import { type ModalHostProps, openModal } from '..';

describe('openModal', () => {
  it('should unmount its React root when the modal is gone', async () => {
    const onUnmount = jest.fn();

    const Host = ({ isOpen, dialogRef }: ModalHostProps) => {
      useEffect(() => onUnmount, []);

      return createPortal(
        isOpen ? <div ref={dialogRef} role="dialog" /> : null,
        document.body
      );
    };

    let modal!: ReturnType<typeof openModal<void>>;

    act(() => {
      modal = openModal<void>(Host, undefined);
    });

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(onUnmount).not.toHaveBeenCalled();

    act(() => modal.close());
    await modal;

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await waitFor(() => expect(onUnmount).toHaveBeenCalledTimes(1));
  });
});
