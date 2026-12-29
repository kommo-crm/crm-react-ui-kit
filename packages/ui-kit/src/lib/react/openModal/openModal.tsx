import React, { type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';

import { type ModalHostProps, type OpenedModal } from './openModal.types';

/**
 * Mounts a modal into its own React root and removes it when the exit animation
 * is over.
 *
 * `closeResult` is what the promise gives when the modal is closed by `close()`.
 */
export const openModal = <Result,>(
  Host: ComponentType<ModalHostProps<Result>>,
  closeResult: Result
): OpenedModal<Result> => {
  /**
   * The modal goes to `document.body` through a portal, so the container of
   * the root doesn't have to be on the page.
   */
  const root = createRoot(document.createElement('div'));

  let isOpen = true;
  let hasBeenMounted = false;
  let close: () => void = () => undefined;

  /**
   * By the time of the timer React has applied the changes of the same root.
   */
  const unmountLater = () => {
    setTimeout(() => root.unmount());
  };

  const setDialogNode = (node: HTMLDivElement | null) => {
    if (node) {
      hasBeenMounted = true;
    } else if (!isOpen) {
      unmountLater();
    }
  };

  let render: () => void = () => undefined;

  const promise = new Promise<Result>((resolve, reject) => {
    const settle = (callback: () => void) => {
      if (!isOpen) {
        return;
      }

      isOpen = false;
      render();

      if (!hasBeenMounted) {
        unmountLater();
      }

      callback();
    };

    const handleClose = (result: Result) => settle(() => resolve(result));
    const handleFail = (error: unknown) => settle(() => reject(error));

    render = () => {
      root.render(
        <Host
          isOpen={isOpen}
          dialogRef={setDialogNode}
          onClose={handleClose}
          onFail={handleFail}
        />
      );
    };

    close = () => handleClose(closeResult);
    render();
  });

  return Object.assign(promise, { close });
};
