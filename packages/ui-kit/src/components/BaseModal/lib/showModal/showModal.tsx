import React, { type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';

import {
  type ModalChangeDetails,
  type ModalChangeReason,
} from '@ui-kit/components/CoreModal';
import { ModalPresenceContext } from '@ui-kit/components/CoreModal/CoreModal.presence';

import { BaseModalDialogTheme } from '../../components/Dialog';
import { Suspense } from '../../components/Suspense';

import {
  type OpenedModal,
  type ShowModalOptions,
  type ShownModalProps,
} from './showModal.types';

import { ShownModal } from './ShownModal';

/**
 * Reasons that are not a wish of the user to leave the window: its action is
 * done, or its page is gone.
 */
const REASONS_WITHOUT_REQUEST: (ModalChangeReason | undefined)[] = [
  'accept',
  'page-change',
];

/**
 * Opens a window without JSX: mounts it into a React root of its own and removes
 * the root when the exit animation is over.
 *
 * Any component that takes `isOpen` and `onOpenChange` will do. While the code
 * of a component created with `React.lazy` is loading, an overlay with a spinner
 * is shown.
 */
export const showModal = <Props extends Partial<ShownModalProps>>(
  Modal: ComponentType<Props>,
  props: Omit<Props, keyof ShownModalProps>,
  options: ShowModalOptions = {}
): OpenedModal => {
  const {
    theme = BaseModalDialogTheme,
    'aria-label': ariaLabel = '',
    onCloseRequest,
    onClose,
  } = options;

  /**
   * The window goes to `document.body` through a portal, so the container of
   * the root doesn't have to be on the page.
   */
  const root = createRoot(document.createElement('div'));

  let isOpen = true;
  let presentModals = 0;

  /**
   * React can't remove the root while it is applying the changes of the same
   * root.
   */
  const handleClosed = () => {
    if (!isOpen && presentModals === 0) {
      setTimeout(() => root.unmount());
    }
  };

  const presence = {
    add: () => {
      presentModals += 1;

      return () => {
        presentModals -= 1;
        handleClosed();
      };
    },
  };

  const render = (close: () => void) => {
    const handleOpenChange = (
      nextIsOpen: boolean,
      details?: ModalChangeDetails
    ) => {
      if (nextIsOpen || !isOpen) {
        return;
      }

      const isRequest = !REASONS_WITHOUT_REQUEST.includes(details?.reason);

      if (isRequest && onCloseRequest?.() === false) {
        return;
      }

      close();
    };

    const handleError = (error: unknown) => {
      close();

      /**
       * The window has no parent that would catch the error, so it goes to the
       * error monitoring of the page.
       */
      setTimeout(() => {
        throw error;
      });
    };

    /**
     * TypeScript can't put a generic type together from its own parts.
     */
    const modalProps = {
      ...props,
      isOpen,
      onOpenChange: handleOpenChange,
    } as unknown as Props;

    root.render(
      <ShownModal isOpen={isOpen} onClosed={handleClosed} onError={handleError}>
        <ModalPresenceContext.Provider value={presence}>
          <Suspense
            theme={theme}
            aria-label={ariaLabel}
            isOpen={isOpen}
            onOpenChange={handleOpenChange}
          >
            <Modal {...modalProps} />
          </Suspense>
        </ModalPresenceContext.Provider>
      </ShownModal>
    );
  };

  const close = () => {
    if (!isOpen) {
      return;
    }

    isOpen = false;
    render(close);

    /**
     * A ready window calls `onAction` and `onCancel` after it asks to close. They
     * tell how it was closed, so `onClose` waits for them.
     */
    void Promise.resolve().then(onClose);
  };

  render(close);

  return { close };
};
