import { useEffect, useRef } from 'react';

import { subscribeToPageChange } from '@kommo-crm/page-layers/PageChange';

import { type ModalChangeReason } from '../../CoreModal.props';

interface CloseOnPageChangeOptions {
  isEnabled: boolean;
  onCloseRequest: (reason: ModalChangeReason) => void;
}

/**
 * Asks to close the modal when the application goes to another page.
 */
export const useCloseOnPageChange = (options: CloseOnPageChangeOptions) => {
  const { isEnabled, onCloseRequest } = options;

  const onCloseRequestRef = useRef(onCloseRequest);

  onCloseRequestRef.current = onCloseRequest;

  useEffect(() => {
    if (!isEnabled) {
      return;
    }

    return subscribeToPageChange(() => {
      onCloseRequestRef.current('page-change');
    });
  }, [isEnabled]);
};
