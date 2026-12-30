import React, { type ComponentType } from 'react';
import { createRoot } from 'react-dom/client';

import { type ModalChangeDetails } from '@ui-kit/components/CoreModal';
import { ModalPresenceContext } from '@ui-kit/components/CoreModal/CoreModal.presence';

import { BaseModalDialogTheme } from '../../components/Dialog';
import { Suspense } from '../../components/Suspense';

import {
  type OpenedModal,
  type ShowModalOptions,
  type ShownModalProps,
} from './showModal.types';

import { ShownModal } from './ShownModal';

interface ShownModalHandlers {
  onOpenChange: (isOpen: boolean, details?: ModalChangeDetails) => void;
  onError: (error: unknown) => void;
}

/**
 * The window is closing, and the promise has already settled.
 */
const NO_HANDLERS: ShownModalHandlers = {
  onOpenChange: () => undefined,
  onError: () => undefined,
};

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
  const { theme = BaseModalDialogTheme, 'aria-label': ariaLabel = '' } =
    options;

  /**
   * The window goes to `document.body` through a portal, so the container of
   * the root doesn't have to be on the page.
   */
  const root = createRoot(document.createElement('div'));

  let isOpen = true;
  let presentModals = 0;
  let close: () => void = () => undefined;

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

  const render = ({ onOpenChange, onError }: ShownModalHandlers) => {
    /**
     * TypeScript can't put a generic type together from its own parts.
     */
    const modalProps = { ...props, isOpen, onOpenChange } as unknown as Props;

    root.render(
      <ShownModal isOpen={isOpen} onClosed={handleClosed} onError={onError}>
        <ModalPresenceContext.Provider value={presence}>
          <Suspense
            theme={theme}
            aria-label={ariaLabel}
            isOpen={isOpen}
            onOpenChange={onOpenChange}
          >
            <Modal {...modalProps} />
          </Suspense>
        </ModalPresenceContext.Provider>
      </ShownModal>
    );
  };

  const promise = new Promise<boolean>((resolve, reject) => {
    const settle = (callback: () => void) => {
      if (isOpen) {
        isOpen = false;
        render(NO_HANDLERS);
        callback();
      }
    };

    const handleOpenChange: ShownModalHandlers['onOpenChange'] = (
      nextIsOpen,
      details
    ) => {
      if (!nextIsOpen) {
        settle(() => resolve(details?.reason === 'accept'));
      }
    };

    const handleError = (error: unknown) => settle(() => reject(error));

    close = () => settle(() => resolve(false));
    render({ onOpenChange: handleOpenChange, onError: handleError });
  });

  return Object.assign(promise, { close });
};
